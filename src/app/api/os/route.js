import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import {
  requireApiSession,
  runWithAudit,
  ALL_ROLES,
  MANAGER_ROLES,
  assertOsIdAccess,
  jsonForbidden,
} from '@/lib/auth-policy';
import { enqueueOsAbertura } from '@/lib/outbox';

export async function GET(request) {
  const gate = await requireApiSession(request, { roles: ALL_ROLES });
  if (gate.error) return gate.error;
  const { session } = gate;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') || '';
  const situacao = searchParams.get('situacao') || '';

  const where = {};
  if (situacao) where.situacao = situacao;

  if (session.perfil === 'user') {
    where.matricula = session.matricula || 'SEM_MATRICULA_VINCULADA';
  }

  if (q) {
    where.AND = [
      ...(session.perfil === 'user' && where.matricula ? [{ matricula: where.matricula }] : []),
      {
        OR: [
          { veiculo: { placa: { contains: q, mode: 'insensitive' } } },
          { veiculo: { cliente: { nome: { contains: q, mode: 'insensitive' } } } },
        ],
      },
    ];
    if (session.perfil === 'user') delete where.matricula;
  }

  const ordens = await prisma.ordemServico.findMany({
    where,
    include: {
      veiculo: { include: { cliente: true } },
      funcionario: true,
      itens: { include: { produto: true } },
    },
    orderBy: { dataOs: 'desc' },
    take: 100,
  });

  return NextResponse.json(ordens);
}

export async function POST(request) {
  const gate = await requireApiSession(request, { roles: ALL_ROLES });
  if (gate.error) return gate.error;
  const { session } = gate;

  return runWithAudit(request, async () => {
    const body = await request.json();
    const { itens, ...osData } = body;

    const veiculoId = parseInt(osData.veiculoId, 10);
    const kmAtual = parseInt(osData.kmAtual, 10) || 0;
    const kmProximo = parseInt(osData.kmProximo, 10) || parseInt(osData.kmProximaTroca, 10) || null;

    let matricula = String(osData.funcionarioId || osData.matricula || '');
    if (session.perfil === 'user') {
      if (!session.matricula) return jsonForbidden();
      matricula = session.matricula;
    }

    let previsaoRetorno = null;
    if (kmAtual > 0) {
      const historico = await prisma.ordemServico.findMany({
        where: { veiculoId, kmAtual: { gt: 0 } },
        orderBy: { dataOs: 'desc' },
        take: 5,
      });

      let rodagemDiaria = null;
      if (historico.length >= 1) {
        const osAnterior = historico[0];
        const diffKm = kmAtual - osAnterior.kmAtual;
        const diffDias = (Date.now() - new Date(osAnterior.dataOs).getTime()) / (1000 * 3600 * 24);

        if (diffKm > 0 && diffDias >= 1) {
          rodagemDiaria = diffKm / diffDias;
        }
      }

      if (kmProximo) {
        if (rodagemDiaria && rodagemDiaria > 0) {
          const kmFaltante = kmProximo - kmAtual;
          const diasFaltantes = Math.ceil(kmFaltante / rodagemDiaria);
          previsaoRetorno = new Date(Date.now() + diasFaltantes * 24 * 3600 * 1000);
        } else {
          previsaoRetorno = new Date(Date.now() + 180 * 24 * 3600 * 1000);
        }
      }
    }

    const os = await prisma.ordemServico.create({
      data: {
        veiculoId,
        kmAtual,
        kmProximo,
        matricula,
        tabelaPreco: osData.tabelaPreco || 'varejo',
        observacoes: osData.observacoes || '',
        previsaoRetorno,
        situacao: 'Aberta',
        tipoKm: osData.tipoKm,
        luzOleo: osData.luzOleo,
        formaPagamento: osData.formaPagamento,
        oleoRecomendado: osData.oleoRecomendado,
        itens: {
          create: itens.map((item) => ({
            produtoId: parseInt(item.produtoId, 10),
            quantidade: parseFloat(item.quantidade),
            valorUnit: parseFloat(item.valorUnit),
            tabelaUsada: item.tabelaUsada || osData.tabelaPreco || 'varejo',
          })),
        },
        checklist: osData.checklist ? { create: osData.checklist } : undefined,
        ocorrencias: osData.ocorrencias ? { create: osData.ocorrencias } : undefined,
      },
      include: {
        veiculo: { include: { cliente: true } },
        funcionario: true,
        itens: { include: { produto: true } },
        checklist: true,
        ocorrencias: true,
      },
    });

    await enqueueOsAbertura(prisma, os);

    return NextResponse.json(os, { status: 201 });
  });
}

export async function PUT(request) {
  const gate = await requireApiSession(request, { roles: ALL_ROLES });
  if (gate.error) return gate.error;
  const { session } = gate;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });

  const access = await assertOsIdAccess(prisma, session, id);
  if (!access.ok) return access.error;

  return runWithAudit(request, async () => {
    const body = await request.json();

    if (session.perfil === 'user' && body.matricula && body.matricula !== session.matricula) {
      return jsonForbidden();
    }

    let dataToUpdate = { ...body };

    // Sincronização de Status: statusFluxo -> FINALIZADA => situacao -> Finalizada e bloqueada -> true
    if (body.statusFluxo === 'FINALIZADA' || body.situacao === 'Finalizada') {
      dataToUpdate.situacao = 'Finalizada';
      dataToUpdate.bloqueada = true;
      dataToUpdate.bloqueadaEm = new Date();
      dataToUpdate.statusFluxo = 'FINALIZADA';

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

    const { checklist, ocorrencias, ...restUpdate } = dataToUpdate;

    const updatedOs = await prisma.ordemServico.update({
      where: { id: parseInt(id, 10) },
      data: {
        ...restUpdate,
        ...(checklist && {
          checklist: {
            deleteMany: {},
            create: checklist.map(c => ({
              itemNome: c.itemNome, ordemExibicao: c.ordemExibicao,
              solicitadoND: c.solicitadoND, solicitadoTR: c.solicitadoTR, solicitadoIN: c.solicitadoIN,
              realizadoND: c.realizadoND, realizadoTR: c.realizadoTR, realizadoOK: c.realizadoOK
            }))
          }
        }),
        ...(ocorrencias && {
          ocorrencias: {
            deleteMany: {},
            create: ocorrencias.map(o => ({
              descricao: o.descricao, marcado: o.marcado, observacao: o.observacao
            }))
          }
        })
      },
    });

    return NextResponse.json(updatedOs);
  });
}

export async function DELETE(request) {
  const gate = await requireApiSession(request, { roles: MANAGER_ROLES });
  if (gate.error) return gate.error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });

  return runWithAudit(request, async () => {
    await prisma.ordemServico.delete({
      where: { id: parseInt(id, 10) },
    });

    return new NextResponse(null, { status: 204 });
  });
}
