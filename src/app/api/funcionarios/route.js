import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireApiSession, runWithAudit, MANAGER_ROLES, ALL_ROLES } from '@/lib/auth-policy';

export async function GET(request) {
  const gate = await requireApiSession(request, { roles: ALL_ROLES });
  if (gate.error) return gate.error;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') || '';
  const onlyActive = searchParams.get('active') === 'true';

  const where = {};
  if (onlyActive) where.status = 'Ativo';
  if (q) {
    where.OR = [
      { nome: { contains: q, mode: 'insensitive' } },
      { matricula: { contains: q, mode: 'insensitive' } },
    ];
  }

  const funcionarios = await prisma.funcionario.findMany({
    where,
    orderBy: { nome: 'asc' },
  });
  return NextResponse.json(funcionarios);
}

export async function POST(request) {
  const gate = await requireApiSession(request, { roles: MANAGER_ROLES });
  if (gate.error) return gate.error;
  return runWithAudit(request, async () => {
    try {
      const body = await request.json();
      const data = {
        matricula: body.matricula,
        nome: body.nome,
        cpf: body.cpf || '',
        cargo: body.cargo || 'Mecânico',
        status: body.status || 'Ativo',
      };
      const funcionario = await prisma.funcionario.create({ data });
      return NextResponse.json(funcionario, { status: 201 });
    } catch (error) {
      console.error('Error creating funcionario:', error);
      if (error.code === 'P2002') {
        return NextResponse.json({ error: 'Esta matrícula já está em uso por outro integrante.' }, { status: 400 });
      }
      return NextResponse.json({ error: `Erro ao criar: ${error.message || 'Erro desconhecido'}` }, { status: 500 });
    }
  });
}

export async function PUT(request) {
  const gate = await requireApiSession(request, { roles: MANAGER_ROLES });
  if (gate.error) return gate.error;
  return runWithAudit(request, async () => {
    try {
      const { searchParams } = new URL(request.url);
      const matricula = searchParams.get('id');
      if (!matricula) return NextResponse.json({ error: 'Matrícula is required' }, { status: 400 });

      const body = await request.json();
      const updated = await prisma.funcionario.update({
        where: { matricula },
        data: {
          nome: body.nome,
          cpf: body.cpf,
          cargo: body.cargo,
          status: body.status,
        },
      });
      return NextResponse.json(updated);
    } catch (error) {
      console.error('Error updating funcionario:', error);
      return NextResponse.json({ error: `Erro ao atualizar: ${error.message}` }, { status: 500 });
    }
  });
}

export async function DELETE(request) {
  const gate = await requireApiSession(request, { roles: MANAGER_ROLES });
  if (gate.error) return gate.error;
  return runWithAudit(request, async () => {
    try {
      const { searchParams } = new URL(request.url);
      const matricula = searchParams.get('id');
      if (!matricula) return NextResponse.json({ error: 'Matrícula is required' }, { status: 400 });

      await prisma.funcionario.delete({ where: { matricula } });
      return new NextResponse(null, { status: 204 });
    } catch (error) {
      console.error('Error deleting funcionario:', error);
      return NextResponse.json({ error: `Erro ao excluir: ${error.message}` }, { status: 500 });
    }
  });
}
