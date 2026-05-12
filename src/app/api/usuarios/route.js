import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { hashSync } from 'bcryptjs';
import { requireApiSession, runWithAudit, MANAGER_ROLES } from '@/lib/auth-policy';

export async function GET(request) {
  const gate = await requireApiSession(request, { roles: MANAGER_ROLES });
  if (gate.error) return gate.error;

  const usuarios = await prisma.usuario.findMany({
    select: { id: true, nome: true, login: true, perfil: true, matricula: true },
    orderBy: { nome: 'asc' },
  });
  return NextResponse.json(usuarios);
}

export async function POST(request) {
  const gate = await requireApiSession(request, { roles: MANAGER_ROLES });
  if (gate.error) return gate.error;
  return runWithAudit(request, async () => {
    const body = await request.json();
    if (body.senha) {
      body.senha = hashSync(body.senha, 10);
    }
    const usuario = await prisma.usuario.create({
      data: body,
      select: { id: true, nome: true, login: true, perfil: true, matricula: true },
    });
    return NextResponse.json(usuario, { status: 201 });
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
    if (body.senha) {
      body.senha = hashSync(body.senha, 10);
    } else {
      delete body.senha;
    }

    const updated = await prisma.usuario.update({
      where: { id: parseInt(id, 10) },
      data: body,
      select: { id: true, nome: true, login: true, perfil: true, matricula: true },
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

    await prisma.usuario.delete({ where: { id: parseInt(id, 10) } });
    return new NextResponse(null, { status: 204 });
  });
}
