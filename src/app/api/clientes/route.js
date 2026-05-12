import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireApiSession, runWithAudit, MANAGER_ROLES } from '@/lib/auth-policy';

export async function GET(request) {
  const gate = await requireApiSession(request, { roles: MANAGER_ROLES });
  if (gate.error) return gate.error;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') || '';

  const clientes = await prisma.cliente.findMany({
    where: q
      ? {
          OR: [
            { nome: { contains: q, mode: 'insensitive' } },
            { cpfCnpj: { contains: q, mode: 'insensitive' } },
            { telefone: { contains: q, mode: 'insensitive' } },
          ],
        }
      : {},
    include: { _count: { select: { veiculos: true } } },
    orderBy: { nome: 'asc' },
    take: 100,
  });

  return NextResponse.json(clientes);
}

export async function POST(request) {
  const gate = await requireApiSession(request, { roles: MANAGER_ROLES });
  if (gate.error) return gate.error;
  return runWithAudit(request, async () => {
    const body = await request.json();
    const cliente = await prisma.cliente.create({ data: body });
    return NextResponse.json(cliente, { status: 201 });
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
    const updated = await prisma.cliente.update({
      where: { id: parseInt(id, 10) },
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
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });

    await prisma.cliente.delete({ where: { id: parseInt(id, 10) } });
    return new NextResponse(null, { status: 204 });
  });
}
