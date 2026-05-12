import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireApiSession, runWithAudit, MANAGER_ROLES, ALL_ROLES } from '@/lib/auth-policy';

export async function GET(request) {
  const gate = await requireApiSession(request, { roles: ALL_ROLES });
  if (gate.error) return gate.error;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') || '';
  const categoria = searchParams.get('categoria') || '';

  const where = {};
  if (q) {
    where.OR = [
      { descricao: { contains: q, mode: 'insensitive' } },
      { categoria: { contains: q, mode: 'insensitive' } },
      { codigo: { contains: q, mode: 'insensitive' } },
    ];
  }
  if (categoria) where.categoria = categoria;

  const produtos = await prisma.produto.findMany({
    where,
    orderBy: { descricao: 'asc' },
  });

  return NextResponse.json(produtos);
}

export async function POST(request) {
  const gate = await requireApiSession(request, { roles: MANAGER_ROLES });
  if (gate.error) return gate.error;
  return runWithAudit(request, async () => {
    const body = await request.json();
    const data = {
      codigo: body.codigo,
      categoria: body.categoria,
      fornecedor: body.fornecedor,
      descricao: body.descricao,
      varejo: body.precoVarejo || body.varejo,
      promo: body.precoPromo || body.promo,
      balcao: body.precoBalcao || body.balcao,
      atacado: body.precoAtacado || body.atacado,
      frota: body.precoFrota || body.frota,
      estoque: body.estoque,
      estoqueMinimo: body.estoqueMinimo,
      unidade: body.unidade,
    };
    const produto = await prisma.produto.create({ data });
    return NextResponse.json(produto, { status: 201 });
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
    const data = {
      codigo: body.codigo,
      categoria: body.categoria,
      fornecedor: body.fornecedor,
      descricao: body.descricao,
      varejo: body.precoVarejo || body.varejo,
      promo: body.precoPromo || body.promo,
      balcao: body.precoBalcao || body.balcao,
      atacado: body.precoAtacado || body.atacado,
      frota: body.precoFrota || body.frota,
      estoque: body.estoque,
      estoqueMinimo: body.estoqueMinimo,
      unidade: body.unidade,
    };

    const produto = await prisma.produto.update({
      where: { id: parseInt(id, 10) },
      data,
    });
    return NextResponse.json(produto);
  });
}

export async function DELETE(request) {
  const gate = await requireApiSession(request, { roles: MANAGER_ROLES });
  if (gate.error) return gate.error;
  return runWithAudit(request, async () => {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });

    await prisma.produto.delete({ where: { id: parseInt(id, 10) } });
    return new NextResponse(null, { status: 204 });
  });
}
