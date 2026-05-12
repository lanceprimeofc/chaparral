import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { hashSync } from 'bcryptjs';
import { requireApiSession, runWithAudit, MANAGER_ROLES } from '@/lib/auth-policy';

export async function PUT(request, { params }) {
  const gate = await requireApiSession(request, { roles: MANAGER_ROLES });
  if (gate.error) return gate.error;
  return runWithAudit(request, async () => {
    const { id } = await params;
    const body = await request.json();
    if (body.senha) body.senha = hashSync(body.senha, 10);
    else delete body.senha;

    const usuario = await prisma.usuario.update({
      where: { id: parseInt(id, 10) },
      data: body,
      select: { id: true, nome: true, login: true, perfil: true },
    });
    return NextResponse.json(usuario);
  });
}

export async function DELETE(request, { params }) {
  const gate = await requireApiSession(request, { roles: MANAGER_ROLES });
  if (gate.error) return gate.error;
  return runWithAudit(request, async () => {
    const { id } = await params;
    await prisma.usuario.delete({ where: { id: parseInt(id, 10) } });
    return NextResponse.json({ success: true });
  });
}
