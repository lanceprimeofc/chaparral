import { sendWhatsAppText } from '@/lib/whatsapp-provider';

export function pickWhatsAppDestination(cliente) {
  const w = cliente?.telefoneWhatsapp?.replace(/\D/g, '') || '';
  const t = cliente?.telefone?.replace(/\D/g, '') || '';
  const phone = w.length >= 10 ? w : t;
  if (!phone || phone.length < 10) return null;
  if (phone.startsWith('55')) return phone;
  return `55${phone}`;
}

export async function enqueueOsAbertura(prisma, os) {
  const cliente = os.veiculo?.cliente;
  const destino = pickWhatsAppDestination(cliente);
  if (!destino) return null;

  const baseUrl = (process.env.APP_BASE_URL || process.env.NEXT_PUBLIC_APP_URL || '').replace(/\/$/, '');
  const link = baseUrl ? `${baseUrl}/os` : 'entre em contato com a loja';
  const texto = `Olá ${cliente?.nome || 'cliente'}! Sua OS #${os.id} foi aberta (placa ${os.veiculo?.placa || '—'}). Acompanhe: ${link}`;

  try {
    return await prisma.outboxMessage.create({
      data: {
        tipo: 'OS_ABERTURA',
        destino,
        dedupeKey: `os_abertura_${os.id}`,
        payload: { osId: os.id, texto },
        status: 'pending',
      },
    });
  } catch {
    return null;
  }
}

/** Enfileira lembretes ~15 dias antes de previsaoRetorno (janela 14–16 dias). */
export async function enqueueTrocaProximaReminders(prisma) {
  const start = new Date();
  start.setDate(start.getDate() + 14);
  const end = new Date();
  end.setDate(end.getDate() + 16);

  const ordens = await prisma.ordemServico.findMany({
    where: {
      previsaoRetorno: { gte: start, lte: end },
      situacao: { not: 'Cancelada' },
    },
    include: { veiculo: { include: { cliente: true } } },
    take: 200,
  });

  for (const os of ordens) {
    const destino = pickWhatsAppDestination(os.veiculo?.cliente);
    if (!destino) continue;
    const day = os.previsaoRetorno.toISOString().slice(0, 10);
    const texto = `Olá ${os.veiculo?.cliente?.nome || ''}! A troca de óleo do veículo ${os.veiculo?.placa || ''} está prevista para ${new Date(os.previsaoRetorno).toLocaleDateString('pt-BR')}. Agende conosco.`;

    try {
      await prisma.outboxMessage.create({
        data: {
          tipo: 'TROCA_PROXIMA',
          destino,
          dedupeKey: `troca_${os.veiculoId}_${day}`,
          payload: { osId: os.id, previsaoRetorno: os.previsaoRetorno, texto },
          status: 'pending',
        },
      });
    } catch {
      /* dedupe */
    }
  }
}

export async function processPendingOutbox(prisma, limit = 25) {
  const pending = await prisma.outboxMessage.findMany({
    where: { status: 'pending' },
    orderBy: { createdAt: 'asc' },
    take: limit,
  });

  for (const msg of pending) {
    const payload = msg.payload && typeof msg.payload === 'object' ? msg.payload : {};
    const text = payload.texto || payload.mensagem || JSON.stringify(payload);

    const result = await sendWhatsAppText(msg.destino, text);

    if (result.ok) {
      await prisma.outboxMessage.update({
        where: { id: msg.id },
        data: { status: 'sent', sentAt: new Date(), lastError: null },
      });
    } else if (result.skipped) {
      await prisma.outboxMessage.update({
        where: { id: msg.id },
        data: {
          status: 'pending',
          tentativas: msg.tentativas + 1,
          lastError: 'skipped_no_provider',
        },
      });
    } else {
      await prisma.outboxMessage.update({
        where: { id: msg.id },
        data: {
          status: msg.tentativas >= 4 ? 'failed' : 'pending',
          tentativas: msg.tentativas + 1,
          lastError: result.body || result.error || `http ${result.status}`,
        },
      });
    }
  }
}
