import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { compareSync } from 'bcryptjs'

export async function POST(request) {
  try {
    const { login, senha } = await request.json();

    if (!login || !senha) {
      return NextResponse.json({ error: 'Preencha todos os campos' }, { status: 400 });
    }

    const user = await prisma.usuario.findUnique({ where: { login } });

    if (!user || !compareSync(senha, user.senha)) {
      return NextResponse.json({ error: 'Usuário e/ou senha inválido(s)' }, { status: 401 });
    }

    const session = { id: user.id, nome: user.nome, login: user.login, perfil: user.perfil, matricula: user.matricula };

    const response = NextResponse.json({ success: true, user: session });

    response.cookies.set('chaparral_session', JSON.stringify(session), {
      httpOnly: true,
      path: '/',
      maxAge: 60 * 60 * 24,
      sameSite: 'lax',
    });

    return response;
  } catch (error) {
    console.error('[auth/login] erro interno:', error);
    const msg = String(error?.message || '');
    const dbOffline = msg.includes("Can't reach database server");

    return NextResponse.json(
      { error: dbOffline ? 'Servidor temporariamente sem conexão com o banco. Tente novamente em instantes.' : 'Falha interna ao autenticar.' },
      { status: dbOffline ? 503 : 500 }
    );
  }
}
