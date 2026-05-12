import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireApiSession, ALL_ROLES } from '@/lib/auth-policy';
import { findBestSpecForVeiculo } from '@/lib/especificacao-match';

export async function GET(request) {
  const gate = await requireApiSession(request, { roles: ALL_ROLES });
  if (gate.error) return gate.error;

  const { searchParams } = new URL(request.url);
  const veiculoId = searchParams.get('veiculoId');
  if (!veiculoId) {
    return NextResponse.json({ error: 'veiculoId obrigatório' }, { status: 400 });
  }

  const veiculo = await prisma.veiculo.findUnique({
    where: { id: parseInt(veiculoId, 10) },
    include: { cliente: true },
  });

  if (!veiculo) {
    return NextResponse.json({ error: 'Veículo não encontrado' }, { status: 404 });
  }

  const match = await findBestSpecForVeiculo(prisma, veiculo);
  if (!match) {
    return NextResponse.json({ spec: null, confianca: null, veiculo });
  }

  return NextResponse.json({
    spec: match.spec,
    confianca: match.confianca,
    veiculo: { id: veiculo.id, placa: veiculo.placa, modelo: veiculo.modelo, motor: veiculo.motor, ano: veiculo.ano },
  });
}
