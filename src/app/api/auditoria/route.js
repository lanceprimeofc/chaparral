import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireApiSession, MANAGER_ROLES } from '@/lib/auth-policy';

export async function GET(request) {
  const gate = await requireApiSession(request, { roles: MANAGER_ROLES });
  if (gate.error) return gate.error;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') || '';
  const entidade = searchParams.get('entidade') || '';

  const where = {};
  if (entidade) where.entidade = entidade;
  if (q) {
    where.OR = [
      { acao: { contains: q.toUpperCase() } },
      { entidadeId: { contains: q } },
    ];
  }

  const logs = await prisma.auditLog.findMany({
    where,
    orderBy: { timestamp: 'desc' },
    take: 100,
  });

  return NextResponse.json(logs);
}
