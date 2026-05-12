import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireApiSession, runWithAudit, ALL_ROLES, MANAGER_ROLES } from '@/lib/auth-policy';

export async function GET(request) {
  const gate = await requireApiSession(request, { roles: ALL_ROLES });
  if (gate.error) return gate.error;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q');

  // Se não tem query, retorna todos (para DataGrid)
  if (!q) {
    const specs = await prisma.especificacaoVeiculo.findMany({
      orderBy: [{ montadora: 'asc' }, { modeloRef: 'asc' }],
    });
    return NextResponse.json(specs);
  }

  // Busca filtrada
  const specs = await prisma.especificacaoVeiculo.findMany({
    where: {
      OR: [
        { modeloRef: { contains: q, mode: 'insensitive' } },
        { montadora: { contains: q, mode: 'insensitive' } },
        { motorRef: { contains: q, mode: 'insensitive' } },
      ],
    },
    take: 50,
  });

  return NextResponse.json(specs);
}

export async function POST(request) {
  const gate = await requireApiSession(request, { roles: MANAGER_ROLES });
  if (gate.error) return gate.error;

  return runWithAudit(request, async () => {
    const body = await request.json();
    const created = await prisma.especificacaoVeiculo.create({ data: body });
    return NextResponse.json(created, { status: 201 });
  });
}

export async function PUT(request) {
  const gate = await requireApiSession(request, { roles: MANAGER_ROLES });
  if (gate.error) return gate.error;

  return runWithAudit(request, async () => {
    const { searchParams } = new URL(request.url);
    const id = parseInt(searchParams.get('id'), 10);
    if (isNaN(id)) return NextResponse.json({ error: 'ID inválido' }, { status: 400 });

    const body = await request.json();
    // Remover campos que não devem ser atualizados
    delete body.id;

    const updated = await prisma.especificacaoVeiculo.update({
      where: { id },
      data: body,
    });
    return NextResponse.json(updated);
  });
}

export async function DELETE(request) {
  const gate = await requireApiSession(request, { roles: MANAGER_ROLES });
  if (gate.error) return gate.error;

  return runWithAudit(request, async () => {
    const { searchParams } = new URL(request.url);
    const id = parseInt(searchParams.get('id'), 10);
    if (isNaN(id)) return NextResponse.json({ error: 'ID inválido' }, { status: 400 });

    await prisma.especificacaoVeiculo.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  });
}
