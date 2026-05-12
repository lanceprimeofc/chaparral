import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { jsonUnauthorized } from '@/lib/auth-policy';

export async function GET() {
  const session = await getSession();
  if (!session) return jsonUnauthorized();
  return NextResponse.json(session);
}
