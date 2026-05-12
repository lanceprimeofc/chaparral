import { NextResponse } from 'next/server';

function readSession(request) {
  const raw = request.cookies.get('chaparral_session')?.value;
  if (!raw) return null;
  try {
    const u = JSON.parse(raw);
    if (u?.id == null) return null;
    return u;
  } catch {
    return null;
  }
}

export function middleware(request) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/login')) {
    return NextResponse.next();
  }

  const protectedPrefixes = [
    '/dashboard',
    '/clientes',
    '/veiculos',
    '/produtos',
    '/os',
    '/funcionarios',
    '/usuarios',
    '/auditoria',
    '/especificacoes',
    '/tabelas-auxiliares',
    '/pontuacao',
  ];

  const needsAuth = pathname === '/' || protectedPrefixes.some((p) => pathname.startsWith(p));

  if (!needsAuth) {
    return NextResponse.next();
  }

  const user = readSession(request);
  if (!user) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (user.perfil === 'user') {
    const forbiddenPaths = [
      '/dashboard',
      '/clientes',
      '/veiculos',
      '/produtos',
      '/usuarios',
      '/auditoria',
      '/funcionarios',
      '/especificacoes',
      '/tabelas-auxiliares',
      '/pontuacao',
    ];
    if (forbiddenPaths.some((path) => pathname.startsWith(path)) || pathname === '/') {
      return NextResponse.redirect(new URL('/os', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
