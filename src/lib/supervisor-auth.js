import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';

/**
 * Valida credenciais de supervisor para desbloqueio de OS finalizada.
 *
 * Regra de negócio (extraída das anotações manuais da OS):
 * - OS bloqueada após ser Finalizada
 * - Edição requer login + senha de admin ou gerente
 * - Gera registro de auditoria com motivo
 *
 * @param {string} login - Login do supervisor
 * @param {string} senha - Senha do supervisor
 * @returns {{ ok: boolean, usuario?: object, error?: string }}
 */
export async function validarSupervisor(login, senha) {
  if (!login || !senha) {
    return { ok: false, error: 'Login e senha são obrigatórios' };
  }

  const usuario = await prisma.usuario.findUnique({
    where: { login },
    select: { id: true, nome: true, perfil: true, senha: true },
  });

  if (!usuario) {
    return { ok: false, error: 'Credenciais inválidas' };
  }

  // Apenas admin e gerente podem desbloquear
  if (!['admin', 'gerente'].includes(usuario.perfil)) {
    return { ok: false, error: 'Usuário não tem permissão de supervisor' };
  }

  const senhaOk = await bcrypt.compare(senha, usuario.senha);
  if (!senhaOk) {
    return { ok: false, error: 'Credenciais inválidas' };
  }

  return {
    ok: true,
    usuario: { id: usuario.id, nome: usuario.nome, perfil: usuario.perfil },
  };
}

/**
 * Desbloqueia temporariamente uma OS para edição.
 * Cria um registro de auditoria.
 *
 * @param {number} osId - ID da OS
 * @param {number} supervisorId - ID do supervisor que autorizou
 * @param {string} motivo - Motivo do desbloqueio
 */
export async function desbloquearOS(osId, supervisorId, motivo) {
  await prisma.ordemServico.update({
    where: { id: osId },
    data: {
      bloqueada: false,
      situacao: 'Aberta',
    },
  });

  await prisma.auditLog.create({
    data: {
      acao: 'DESBLOQUEIO_OS',
      entidade: 'OrdemServico',
      entidadeId: String(osId),
      usuarioId: supervisorId,
      diff: { motivo, supervisorId, desbloqueadoEm: new Date().toISOString() },
    },
  });
}
