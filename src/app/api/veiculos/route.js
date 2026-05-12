import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireApiSession, runWithAudit, MANAGER_ROLES, ALL_ROLES } from '@/lib/auth-policy';

export async function GET(request) {
  const gate = await requireApiSession(request, { roles: ALL_ROLES });
  if (gate.error) return gate.error;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') || '';
  const clienteId = searchParams.get('clienteId');

  const where = {};
  if (clienteId) where.clienteId = parseInt(clienteId, 10);
  if (q) {
    where.OR = [
      { placa: { contains: q, mode: 'insensitive' } },
      { modelo: { contains: q, mode: 'insensitive' } },
      { cliente: { nome: { contains: q, mode: 'insensitive' } } },
    ];
  }

  const veiculos = await prisma.veiculo.findMany({
    where,
    include: { cliente: true },
    orderBy: { modelo: 'asc' },
    take: 100,
  });

  return NextResponse.json(veiculos);
}

export async function POST(request) {
  const gate = await requireApiSession(request, { roles: MANAGER_ROLES });
  if (gate.error) return gate.error;
  return runWithAudit(request, async () => {
    const body = await request.json();
    body.clienteId = parseInt(body.clienteId, 10);
    if (body.ano) body.ano = String(body.ano);
    const veiculo = await prisma.veiculo.create({ data: body, include: { cliente: true } });
    return NextResponse.json(veiculo, { status: 201 });
  });
}

export async function PUT(request) {
  const gate = await requireApiSession(request, { roles: MANAGER_ROLES });
  if (gate.error) return gate.error;
  return runWithAudit(request, async () => {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });

    const body = await request.json();
    if (body.clienteId) body.clienteId = parseInt(body.clienteId, 10);
    if (body.ano) body.ano = String(body.ano);

    const updated = await prisma.veiculo.update({
      where: { id: parseInt(id, 10) },
      data: body,
      include: { cliente: true },
    });
    return NextResponse.json(updated);
  });
}

export async function DELETE(request) {
  const gate = await requireApiSession(request, { roles: MANAGER_ROLES });
  if (gate.error) return gate.error;
  return runWithAudit(request, async () => {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });

    await prisma.veiculo.delete({ where: { id: parseInt(id, 10) } });
    return new NextResponse(null, { status: 204 });
  });
}
