import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireApiSession, runWithAudit, ALL_ROLES, MANAGER_ROLES, assertOsIdAccess, jsonForbidden } from '@/lib/auth-policy';

export async function PUT(request, ctx) {
  const gate = await requireApiSession(request, { roles: ALL_ROLES });
  if (gate.error) return gate.error;
  const { session } = gate;

  const { id } = await ctx.params;
  const access = await assertOsIdAccess(prisma, session, id);
  if (!access.ok) return access.error;

  return runWithAudit(request, async () => {
    const body = await request.json();

    if (session.perfil === 'user' && Object.keys(body).some((k) => k !== 'situacao')) {
      return jsonForbidden();
    }

    if (body.situacao) {
      if (body.situacao === 'Finalizada') {
        const osParaBaixa = await prisma.ordemServico.findFirst({
          where: { id: parseInt(id, 10), situacao: { not: 'Finalizada' } },
          include: { itens: true },
        });
        if (osParaBaixa) {
          for (const item of osParaBaixa.itens) {
            await prisma.produto.update({
              where: { id: item.produtoId },
              data: { estoque: { decrement: Math.ceil(item.quantidade) } },
            });
          }
        }
      }

      const os = await prisma.ordemServico.update({
        where: { id: parseInt(id, 10) },
        data: { situacao: body.situacao },
        include: {
          veiculo: { include: { cliente: true } },
          funcionario: true,
          itens: { include: { produto: true } },
        },
      });
      return NextResponse.json(os);
    }

    return NextResponse.json({ error: 'Invalid update' }, { status: 400 });
  });
}

export async function DELETE(request, ctx) {
  const gate = await requireApiSession(request, { roles: MANAGER_ROLES });
  if (gate.error) return gate.error;

  const { id } = await ctx.params;

  return runWithAudit(request, async () => {
    await prisma.ordemServico.delete({ where: { id: parseInt(id, 10) } });
    return NextResponse.json({ success: true });
  });
}
