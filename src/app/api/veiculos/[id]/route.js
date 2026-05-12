import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireApiSession, runWithAudit, MANAGER_ROLES } from '@/lib/auth-policy';

export async function PUT(request, { params }) {
  const gate = await requireApiSession(request, { roles: MANAGER_ROLES });
  if (gate.error) return gate.error;
  return runWithAudit(request, async () => {
    const { id } = await params;
    const body = await request.json();
    if (body.clienteId) body.clienteId = parseInt(body.clienteId, 10);
    const veiculo = await prisma.veiculo.update({
      where: { id: parseInt(id, 10) },
      data: body,
      include: { cliente: true },
    });
    return NextResponse.json(veiculo);
  });
}

export async function DELETE(request, { params }) {
  const gate = await requireApiSession(request, { roles: MANAGER_ROLES });
  if (gate.error) return gate.error;
  return runWithAudit(request, async () => {
    const { id } = await params;
    await prisma.veiculo.delete({ where: { id: parseInt(id, 10) } });
    return NextResponse.json({ success: true });
  });
}
