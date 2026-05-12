import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { requireApiSession } from '@/lib/auth-policy'
import { validarSupervisor, desbloquearOS } from '@/lib/supervisor-auth'

/**
 * POST /api/os/[id]/desbloquear
 * Body: { login, senha, motivo }
 *
 * Desbloqueia uma OS finalizada mediante credenciais de supervisor.
 */
export async function POST(request, { params }) {
  const { error } = await requireApiSession(request)
  if (error) return error

  const id = parseInt(params.id, 10)
  if (isNaN(id)) {
    return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
  }

  const body = await request.json()
  const { login, senha, motivo } = body

  if (!login || !senha) {
    return NextResponse.json(
      { error: 'Login e senha do supervisor são obrigatórios' },
      { status: 400 }
    )
  }

  // Verificar se a OS existe e está bloqueada
  const os = await prisma.ordemServico.findUnique({
    where: { id },
    select: { id: true, situacao: true, bloqueada: true },
  })

  if (!os) {
    return NextResponse.json({ error: 'OS não encontrada' }, { status: 404 })
  }

  if (!os.bloqueada && os.situacao !== 'Finalizada') {
    return NextResponse.json({ error: 'OS não está bloqueada' }, { status: 400 })
  }

  // Validar credenciais do supervisor
  const result = await validarSupervisor(login, senha)
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 403 })
  }

  // Desbloquear
  await desbloquearOS(id, result.usuario.id, motivo || 'Desbloqueio autorizado')

  return NextResponse.json({
    ok: true,
    message: `OS #${id} desbloqueada por ${result.usuario.nome}`,
    supervisor: result.usuario.nome,
  })
}
