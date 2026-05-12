import { NextResponse } from 'next/server';
import Fuse from 'fuse.js';
import prisma from '@/lib/prisma';
import { requireApiSession, ALL_ROLES } from '@/lib/auth-policy';

export async function GET(request) {
  const gate = await requireApiSession(request, { roles: ALL_ROLES });
  if (gate.error) return gate.error;

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('q') || '').trim();
  if (q.length < 2) {
    return NextResponse.json([]);
  }

  const since = new Date();
  since.setDate(since.getDate() - 30);

  const produtos = await prisma.produto.findMany({
    orderBy: { descricao: 'asc' },
    take: 2500,
  });

  if (!produtos.length) {
    return NextResponse.json([]);
  }

  let giroRows = [];
  try {
    giroRows = await prisma.ordemServicoItem.groupBy({
      by: ['produtoId'],
      where: { ordem: { dataOs: { gte: since } } },
      _sum: { quantidade: true },
    });
  } catch (err) {
    console.error('[produtos/search] giro groupBy:', err);
  }

  const giroMap = new Map(giroRows.map((r) => [r.produtoId, r._sum.quantidade || 0]));

  const fuse = new Fuse(produtos, {
    keys: [
      { name: 'descricao', weight: 0.55 },
      { name: 'codigo', weight: 0.25 },
      { name: 'categoria', weight: 0.12 },
      { name: 'fornecedor', weight: 0.08 },
    ],
    threshold: 0.38,
    distance: 100,
    ignoreLocation: false,
    minMatchCharLength: 2,
  });

  const raw = fuse.search(q, { limit: 40 });
  const scored = raw
    .map((r) => {
      const p = r.item;
      const turnover = giroMap.get(p.id) || 0;
      const fuseScore = r.score ?? 1;
      const combined = fuseScore / (1 + Math.log1p(turnover));
      return { item: p, combined, turnover };
    })
    .sort((a, b) => a.combined - b.combined);

  return NextResponse.json(scored.map((s) => s.item).slice(0, 20));
}
