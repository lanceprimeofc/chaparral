import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireApiSession, MANAGER_ROLES } from '@/lib/auth-policy';

/**
 * Custo aproximado por km no período: soma dos itens de OS / delta de hodômetro.
 */
export async function GET(request) {
  const gate = await requireApiSession(request, { roles: MANAGER_ROLES });
  if (gate.error) return gate.error;

  const { searchParams } = new URL(request.url);
  const clienteId = parseInt(searchParams.get('clienteId') || '', 10);
  const fromStr = searchParams.get('from');
  const toStr = searchParams.get('to');

  if (!clienteId) {
    return NextResponse.json({ error: 'clienteId obrigatório' }, { status: 400 });
  }

  const to = toStr ? new Date(toStr) : new Date();
  const from = fromStr ? new Date(fromStr) : new Date(to.getTime() - 90 * 86_400_000);

  const veiculos = await prisma.veiculo.findMany({
    where: { clienteId },
    select: { id: true, placa: true, modelo: true },
  });

  const ids = veiculos.map((v) => v.id);

  const ordens = await prisma.ordemServico.findMany({
    where: {
      veiculoId: { in: ids },
      dataOs: { gte: from, lte: to },
    },
    orderBy: { dataOs: 'asc' },
    include: {
      itens: true,
    },
  });

  const byVeiculo = new Map();
  for (const v of veiculos) {
    byVeiculo.set(v.id, { veiculo: v, ordens: [], custoTotal: 0 });
  }
  for (const os of ordens) {
    const bucket = byVeiculo.get(os.veiculoId);
    if (!bucket) continue;
    bucket.ordens.push(os);
    const sub = os.itens.reduce((s, i) => s + i.quantidade * i.valorUnit, 0);
    bucket.custoTotal += sub;
  }

  const relatorio = [];

  for (const [, bucket] of byVeiculo) {
    const lista = bucket.ordens;
    if (lista.length === 0) {
      relatorio.push({
        ...bucket.veiculo,
        custoTotal: 0,
        deltaKm: 0,
        custoPorKm: null,
        ordensNoPeriodo: 0,
      });
      continue;
    }
    const kmFirst = lista[0].kmAtual;
    const kmLast = lista[lista.length - 1].kmAtual;
    const deltaKm = Math.max(1, kmLast - kmFirst);
    relatorio.push({
      ...bucket.veiculo,
      custoTotal: bucket.custoTotal,
      deltaKm,
      custoPorKm: bucket.custoTotal / deltaKm,
      ordensNoPeriodo: lista.length,
    });
  }

  relatorio.sort((a, b) => (a.custoPorKm ?? 0) - (b.custoPorKm ?? 0));

  return NextResponse.json({
    periodo: { from: from.toISOString(), to: to.toISOString() },
    clienteId,
    veiculos: relatorio,
  });
}
