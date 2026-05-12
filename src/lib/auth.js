import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export async function getSession() {
  const cookieStore = await cookies();
  const session = cookieStore.get('chaparral_session');
  if (!session) return null;
  try {
    const u = JSON.parse(session.value);
    if (u?.id == null) return null;
    return u;
  } catch {
    return null;
  }
}

export async function requireAuth() {
  const session = await getSession();
  if (!session) {
    return null;
  }
  return session;
}

/**
 * @param {{ roles?: string[] }} [options]
 */
export async function requirePageSession(options = {}) {
  const session = await getSession();
  if (!session) redirect('/login');
  const roles = options.roles;
  if (roles && !roles.includes(session.perfil)) redirect('/os');
  return session;
}
