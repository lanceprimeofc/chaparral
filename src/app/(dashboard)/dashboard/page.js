import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import DashboardClient from './DashboardClient';
import { redirect } from 'next/navigation';
import { predictNextService, DEFAULT_PREDICT_OPTS } from '@/lib/predictive-maintenance';

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect('/login');
  if (session.perfil === 'user') {
    redirect('/os');
  }

  const dataHoje = new Date();
  const data15Dias = new Date();
  data15Dias.setDate(dataHoje.getDate() + 15);

  const veiculosHistorico = await prisma.veiculo.findMany({
    take: 80,
    select: {
      id: true,
      placa: true,
      modelo: true,
      cliente: { select: { nome: true } },
      ordens: {
        where: { kmAtual: { gt: 0 } },
        orderBy: { dataOs: 'asc' },
        select: { dataOs: true, kmAtual: true },
      },
    },
  });

  const manutencaoAlertas = [];
  for (const v of veiculosHistorico) {
    if (v.ordens.length < 1) continue;
    const pred = predictNextService(
      v.ordens.map((o) => ({ dataOs: new Date(o.dataOs), kmAtual: o.kmAtual })),
      DEFAULT_PREDICT_OPTS
    );
    if (pred.attention) {
      manutencaoAlertas.push({
        veiculoId: v.id,
        placa: v.placa,
        modelo: v.modelo,
        clienteNome: v.cliente?.nome,
        predictedDate: pred.predictedDate?.toISOString() ?? null,
        daysUntil: pred.daysUntil,
        status: pred.status,
        estimatedKmNow: pred.estimatedKmNow,
        targetKm: pred.targetKm,
      });
    }
  }
  manutencaoAlertas.sort((a, b) => (a.daysUntil ?? 999) - (b.daysUntil ?? 999));

  const [totalClientes, totalVeiculos, totalProdutos, totalOS, recentOS, estoqueBaixo, retornosProximos] =
    await Promise.all([
      prisma.cliente.count(),
      prisma.veiculo.count(),
      prisma.produto.count(),
      prisma.ordemServico.count(),
      prisma.ordemServico.findMany({
        take: 5,
        orderBy: { dataOs: 'desc' },
        include: {
          veiculo: { include: { cliente: true } },
          funcionario: true,
          itens: true,
        },
      }),
      prisma.produto
        .findMany({
          where: { estoque: { lte: 10 } },
          orderBy: { estoque: 'asc' },
        })
        .then((prods) => prods.filter((p) => p.estoque <= p.estoqueMinimo).slice(0, 10)),
      prisma.ordemServico.findMany({
        where: {
          previsaoRetorno: {
            gte: dataHoje,
            lte: data15Dias,
          },
        },
        include: {
          veiculo: { include: { cliente: true } },
        },
        orderBy: { previsaoRetorno: 'asc' },
        take: 10,
      }),
    ]);

  return (
    <DashboardClient
      user={session}
      stats={{ totalClientes, totalVeiculos, totalProdutos, totalOS }}
      recentOS={JSON.parse(JSON.stringify(recentOS))}
      estoqueBaixo={JSON.parse(JSON.stringify(estoqueBaixo))}
      retornosProximos={JSON.parse(JSON.stringify(retornosProximos))}
      manutencaoAlertas={manutencaoAlertas.slice(0, 15)}
    />
  );
}
