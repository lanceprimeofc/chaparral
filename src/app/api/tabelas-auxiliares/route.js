import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { requireApiSession, runWithAudit, MANAGER_ROLES } from '@/lib/auth-policy'

/**
 * API genérica para tabelas auxiliares (lookups).
 * GET    /api/tabelas-auxiliares?tabela=TipoOleo
 * POST   /api/tabelas-auxiliares  { tabela, data }
 * PUT    /api/tabelas-auxiliares  { tabela, id, data }
 * DELETE /api/tabelas-auxiliares?tabela=TipoOleo&id=1
 */

const TABELAS_PERMITIDAS = {
  TipoOleo: 'tipoOleo',
  ClassificacaoVeiculo: 'classificacaoVeiculo',
  TipoFluido: 'tipoFluido',
  ClassificacaoAPI: 'classificacaoAPI',
  ClassificacaoSAE: 'classificacaoSAE',
  Combustivel: 'combustivel',
  MarcaVeiculo: 'marcaVeiculo',
  TipoTransmissao: 'tipoTransmissao',
  TabelaPontuacao: 'tabelaPontuacao',
}

function getDelegate(tabela) {
  const delegate = TABELAS_PERMITIDAS[tabela]
  if (!delegate) return null
  return prisma[delegate]
}

export async function GET(request) {
  const { error } = await requireApiSession(request)
  if (error) return error

  const { searchParams } = new URL(request.url)
  const tabela = searchParams.get('tabela')

  if (!tabela) {
    // Retornar lista de tabelas disponíveis
    return NextResponse.json({ tabelas: Object.keys(TABELAS_PERMITIDAS) })
  }

  const delegate = getDelegate(tabela)
  if (!delegate) {
    return NextResponse.json({ error: `Tabela "${tabela}" não encontrada` }, { status: 400 })
  }

  const data = await delegate.findMany({ orderBy: { id: 'asc' } })
  return NextResponse.json(data)
}

export async function POST(request) {
  const { error } = await requireApiSession(request, { roles: MANAGER_ROLES })
  if (error) return error

  return runWithAudit(request, async () => {
    const body = await request.json()
    const { tabela, data } = body

    const delegate = getDelegate(tabela)
    if (!delegate) {
      return NextResponse.json({ error: `Tabela "${tabela}" não encontrada` }, { status: 400 })
    }

    const created = await delegate.create({ data })
    return NextResponse.json(created, { status: 201 })
  })
}

export async function PUT(request) {
  const { error } = await requireApiSession(request, { roles: MANAGER_ROLES })
  if (error) return error

  return runWithAudit(request, async () => {
    const body = await request.json()
    const { tabela, id, data } = body

    const delegate = getDelegate(tabela)
    if (!delegate) {
      return NextResponse.json({ error: `Tabela "${tabela}" não encontrada` }, { status: 400 })
    }

    const updated = await delegate.update({
      where: { id: parseInt(id, 10) },
      data,
    })
    return NextResponse.json(updated)
  })
}

export async function DELETE(request) {
  const { error } = await requireApiSession(request, { roles: MANAGER_ROLES })
  if (error) return error

  return runWithAudit(request, async () => {
    const { searchParams } = new URL(request.url)
    const tabela = searchParams.get('tabela')
    const id = searchParams.get('id')

    const delegate = getDelegate(tabela)
    if (!delegate) {
      return NextResponse.json({ error: `Tabela "${tabela}" não encontrada` }, { status: 400 })
    }

    await delegate.delete({ where: { id: parseInt(id, 10) } })
    return NextResponse.json({ ok: true })
  })
}
