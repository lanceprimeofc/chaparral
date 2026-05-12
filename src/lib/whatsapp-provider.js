/**
 * Integração genérica estilo Evolution API / Z-API.
 * Ajuste o corpo conforme o provedor real (paths variam).
 *
 * Variáveis: WHATSAPP_API_URL, WHATSAPP_API_KEY, WHATSAPP_INSTANCE
 */
export async function sendWhatsAppText(destino, text) {
  const base = process.env.WHATSAPP_API_URL;
  const key = process.env.WHATSAPP_API_KEY;
  const instance = process.env.WHATSAPP_INSTANCE;

  if (!base || !key) {
    console.warn('[WhatsApp] WHATSAPP_API_URL / WHATSAPP_API_KEY não configurados — mensagem não enviada.');
    return { ok: false, skipped: true };
  }

  const url = instance
    ? `${base.replace(/\/$/, '')}/message/sendText/${instance}`
    : `${base.replace(/\/$/, '')}/message/sendText`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: key,
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({ number: destino, text, Text: text }),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      return { ok: false, status: res.status, body };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: String(e?.message || e) };
  }
}
