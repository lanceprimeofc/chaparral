import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { enqueueTrocaProximaReminders, processPendingOutbox } from '@/lib/outbox';

/**
 * Agende no provedor (Vercel Cron, etc.) com header:
 * Authorization: Bearer <CRON_SECRET>
 */
export async function GET(request) {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get('authorization');
  const token = auth?.startsWith('Bearer ') ? auth.slice(7) : request.headers.get('x-cron-secret');

  if (!secret || token !== secret) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  await enqueueTrocaProximaReminders(prisma);
  await processPendingOutbox(prisma, 40);

  return NextResponse.json({ ok: true });
}
