import { NextResponse } from 'next/server';
import { auditContext } from '@/lib/audit-context';

export const ALL_ROLES = ['admin', 'gerente', 'user'];
export const MANAGER_ROLES = ['admin', 'gerente'];

const HIERARCHY = { admin: 3, gerente: 2, user: 1 };

export function parseSessionFromCookieValue(value) {
  if (!value) return null;
  try {
    const u = JSON.parse(value);
    if (u?.id == null) return null;
    return u;
  } catch {
    return null;
  }
}

export function getSessionFromRequest(request) {
  const raw = request.cookies.get('chaparral_session')?.value;
  return parseSessionFromCookieValue(raw);
}

export function getClientIp(request) {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    undefined
  );
}

export function jsonUnauthorized() {
  return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
}

export function jsonForbidden() {
  return NextResponse.json({ error: 'Sem permissão' }, { status: 403 });
}

/**
 * @param {Request} request
 * @param {{ roles?: string[], minRole?: keyof typeof HIERARCHY }} [options]
 */
export async function requireApiSession(request, options = {}) {
  const session = getSessionFromRequest(request);
  if (!session) return { error: jsonUnauthorized() };

  const roles = options.roles ?? ALL_ROLES;
  if (!roles.includes(session.perfil)) return { error: jsonForbidden() };

  if (options.minRole) {
    if ((HIERARCHY[session.perfil] ?? 0) < HIERARCHY[options.minRole]) {
      return { error: jsonForbidden() };
    }
  }

  return { session };
}

export async function runWithAudit(request, fn) {
  const session = getSessionFromRequest(request);
  const ip = getClientIp(request);
  const userAgent = request.headers.get('user-agent') || undefined;
  return auditContext.run({ userId: session?.id ?? null, ip: ip ?? null, userAgent }, fn);
}

export function assertOsMatriculaAccess(session, matriculaEsperada) {
  if (session.perfil !== 'user') return { ok: true };
  if (!session.matricula) return { ok: false, error: jsonForbidden() };
  if (session.matricula !== matriculaEsperada) return { ok: false, error: jsonForbidden() };
  return { ok: true };
}

export async function assertOsIdAccess(prisma, session, osId) {
  if (session.perfil !== 'user') return { ok: true };
  const id = parseInt(String(osId), 10);
  if (Number.isNaN(id)) {
    return { ok: false, error: NextResponse.json({ error: 'ID inválido' }, { status: 400 }) };
  }
  const os = await prisma.ordemServico.findUnique({
    where: { id },
    select: { matricula: true },
  });
  if (!os) return { ok: false, error: NextResponse.json({ error: 'OS não encontrada' }, { status: 404 }) };
  return assertOsMatriculaAccess(session, os.matricula);
}
