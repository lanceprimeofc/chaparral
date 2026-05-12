function normalizeText(s) {
  if (!s) return '';
  return s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toUpperCase()
    .trim();
}

function yearInRange(year, anoInicio, anoFim) {
  if (year == null || Number.isNaN(year)) return true;
  if (year < anoInicio) return false;
  if (anoFim == null) return true;
  return year <= anoFim;
}

/**
 * @param {import('@prisma/client').PrismaClient} prisma
 * @param {{ modelo: string, motor: string, ano: string }} veiculo
 */
export async function findBestSpecForVeiculo(prisma, veiculo) {
  const year = parseInt(String(veiculo.ano).replace(/\D/g, ''), 10) || null;
  const modelo = veiculo.modelo || '';
  const motor = veiculo.motor || '';
  const tokenModelo = modelo.split(/\s+/).filter(Boolean)[0] || modelo.slice(0, 6);
  const tokenMotor = motor.split(/\s+/).filter(Boolean)[0] || motor.slice(0, 4);

  const candidates = await prisma.especificacaoVeiculo.findMany({
    where: {
      OR: [
        { modeloRef: { contains: tokenModelo, mode: 'insensitive' } },
        { motorRef: { contains: tokenMotor, mode: 'insensitive' } },
      ],
    },
    take: 50,
  });

  let best = null;
  let bestScore = -1;
  const nm = normalizeText(modelo);
  const mo = normalizeText(motor);

  for (const s of candidates) {
    if (!yearInRange(year, s.anoInicio, s.anoFim)) continue;
    const sm = normalizeText(s.modeloRef);
    const sr = normalizeText(s.motorRef);
    let score = 0;
    if (nm && sm && (nm.includes(sm) || sm.includes(nm) || sm.includes(tokenModelo.toUpperCase())))
      score += 4;
    if (mo && sr && (mo.includes(sr) || sr.includes(mo))) score += 4;
    if (year != null && s.anoInicio <= year) score += 1;
    if (score > bestScore) {
      bestScore = score;
      best = s;
    }
  }

  if (!best || bestScore < 2) return null;

  return {
    spec: best,
    confianca: bestScore >= 7 ? 'ALTA' : 'MÉDIA',
  };
}
