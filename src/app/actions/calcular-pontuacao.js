'use server'

import prisma from '@/lib/prisma'
import { format } from 'date-fns'

/**
 * Calcula a pontuação de um mecânico ao finalizar uma OS.
 *
 * Regra de negócio:
 * - Pontuação baseada EXCLUSIVAMENTE nos Realizados pelo mecânico
 * - RealizadoTR → aplica pontos_tr da TabelaPontuacao
 * - RealizadoOK → aplica pontos_ok da TabelaPontuacao
 * - Solicitados NÃO geram pontos
 * - Pontuação por tipo de veículo (Passeio=8, Utilitário=16, etc.)
 * - Agrupamento por mês calendário (01 a 30/31)
 *
 * @param {number} osId - ID da Ordem de Serviço
 * @returns {{ ok: boolean, pontosTotal?: number, detalhamento?: object, error?: string }}
 */
export async function calcularPontuacaoOS(osId) {
  try {
    // 1. Buscar OS com checklist e veículo
    const os = await prisma.ordemServico.findUnique({
      where: { id: osId },
      include: {
        checklist: true,
        veiculo: true,
      },
    })

    if (!os) {
      return { ok: false, error: 'OS não encontrada' }
    }

    if (os.situacao !== 'Finalizada') {
      return { ok: false, error: 'OS precisa estar Finalizada para calcular pontuação' }
    }

    // 2. Buscar todas as regras de pontuação
    const regras = await prisma.tabelaPontuacao.findMany()
    const regraMap = {}
    for (const r of regras) {
      regraMap[r.servico.toLowerCase()] = r
    }

    const detalhamento = {}
    let pontosTotal = 0

    // 3. Para cada item do checklist realizado
    for (const item of os.checklist) {
      const nomeKey = item.itemNome.toLowerCase()
      const regra = regraMap[nomeKey]

      if (!regra) continue

      if (item.realizadoTR) {
        const pontos = regra.pontosTR
        if (pontos > 0) {
          detalhamento[`${item.itemNome} (TR)`] = pontos
          pontosTotal += pontos
        }
      } else if (item.realizadoOK) {
        const pontos = regra.pontosOK
        if (pontos > 0) {
          detalhamento[`${item.itemNome} (OK)`] = pontos
          pontosTotal += pontos
        }
      }
    }

    // 4. Buscar tipo de veículo via especificação
    let tipoVeiculo = 'Passeio' // default
    try {
      const spec = await prisma.especificacaoVeiculo.findFirst({
        where: {
          modeloRef: { contains: os.veiculo.modelo.split(' ')[0], mode: 'insensitive' },
        },
        select: { tipoVeiculo: true },
      })
      if (spec?.tipoVeiculo) tipoVeiculo = spec.tipoVeiculo
    } catch {
      // fallback silencioso
    }

    // 5. Pontos do tipo de veículo
    const regraTipo = regraMap[tipoVeiculo.toLowerCase()]
    if (regraTipo) {
      const pontosTipo = regraTipo.pontosTR || 0
      if (pontosTipo > 0) {
        detalhamento[`Tipo: ${tipoVeiculo}`] = pontosTipo
        pontosTotal += pontosTipo
      }
    }

    // 6. Mês de referência (mês calendário da OS)
    const mesRef = format(new Date(os.dataOs), 'yyyy-MM')

    // 7. Salvar ou atualizar pontuação
    await prisma.pontuacaoOS.upsert({
      where: { osId },
      update: {
        pontosTotal,
        detalhamento,
        matricula: os.matricula,
        mesRef,
        calculadoEm: new Date(),
      },
      create: {
        osId,
        matricula: os.matricula,
        pontosTotal,
        detalhamento,
        mesRef,
      },
    })

    return { ok: true, pontosTotal, detalhamento }
  } catch (error) {
    console.error('Erro ao calcular pontuação:', error)
    return { ok: false, error: 'Erro interno ao calcular pontuação' }
  }
}

/**
 * Gera relatório de produtividade mensal dos mecânicos.
 *
 * @param {string} mesRef - Mês de referência no formato "2026-04"
 * @returns {{ ok: boolean, ranking?: Array, error?: string }}
 */
export async function gerarRelatorioProdutividade(mesRef) {
  try {
    // Buscar todas as pontuações do mês agrupadas por mecânico
    const pontuacoes = await prisma.pontuacaoOS.findMany({
      where: { mesRef },
      include: {
        ordem: {
          select: {
            id: true,
            dataOs: true,
            veiculo: { select: { placa: true, modelo: true } },
          },
        },
      },
      orderBy: { pontosTotal: 'desc' },
    })

    // Agrupar por matrícula
    const porMecanico = {}
    for (const p of pontuacoes) {
      if (!porMecanico[p.matricula]) {
        porMecanico[p.matricula] = {
          matricula: p.matricula,
          totalPontos: 0,
          totalOS: 0,
          detalhes: [],
        }
      }
      porMecanico[p.matricula].totalPontos += p.pontosTotal
      porMecanico[p.matricula].totalOS += 1
      porMecanico[p.matricula].detalhes.push({
        osId: p.osId,
        pontos: p.pontosTotal,
        data: p.ordem?.dataOs,
        veiculo: p.ordem?.veiculo
          ? `${p.ordem.veiculo.modelo} - ${p.ordem.veiculo.placa}`
          : '—',
      })
    }

    // Buscar nomes dos funcionários
    const matriculas = Object.keys(porMecanico)
    const funcionarios = await prisma.funcionario.findMany({
      where: { matricula: { in: matriculas } },
      select: { matricula: true, nome: true, apelido: true },
    })

    const funcMap = {}
    for (const f of funcionarios) {
      funcMap[f.matricula] = f
    }

    // Montar ranking
    const ranking = Object.values(porMecanico)
      .map((m) => ({
        ...m,
        nome: funcMap[m.matricula]?.nome || m.matricula,
        apelido: funcMap[m.matricula]?.apelido || '',
        mediaPorOS: m.totalOS > 0 ? Math.round(m.totalPontos / m.totalOS) : 0,
      }))
      .sort((a, b) => b.totalPontos - a.totalPontos)

    return { ok: true, ranking }
  } catch (error) {
    console.error('Erro ao gerar relatório:', error)
    return { ok: false, error: 'Erro interno ao gerar relatório' }
  }
}
