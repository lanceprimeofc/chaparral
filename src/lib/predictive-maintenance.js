export const DEFAULT_PREDICT_OPTS = {
  intervalKm: 10_000,
  maxMonths: 6,
  attentionDays: 15,
};

function daysBetween(a, b) {
  const ms = b.getTime() - a.getTime();
  return Math.max(1, Math.round(ms / 86_400_000));
}

function median(nums) {
  if (!nums.length) return null;
  const s = [...nums].sort((x, y) => x - y);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/**
 * @param {{ dataOs: Date, kmAtual: number }[]} osRows ordenado ASC por dataOs
 * @param {typeof DEFAULT_PREDICT_OPTS} opts
 */
export function predictNextService(osRows, opts = DEFAULT_PREDICT_OPTS) {
  const { intervalKm, maxMonths, attentionDays } = { ...DEFAULT_PREDICT_OPTS, ...opts };
  if (!osRows?.length) return { status: 'SEM_DADOS', attention: false };

  const rates = [];
  for (let i = 1; i < osRows.length; i++) {
    const prev = osRows[i - 1];
    const cur = osRows[i];
    const dKm = cur.kmAtual - prev.kmAtual;
    if (dKm <= 0) continue;
    const dDays = daysBetween(prev.dataOs, cur.dataOs);
    rates.push(dKm / dDays);
  }

  const kmPerDay = median(rates) ?? 0;
  const last = osRows[osRows.length - 1];
  const now = new Date();

  const daysSinceLast = daysBetween(last.dataOs, now);
  const estimatedKmNow = last.kmAtual + kmPerDay * daysSinceLast;

  const targetKm = last.kmAtual + intervalKm;
  const daysToKm = kmPerDay > 0 ? Math.ceil((targetKm - estimatedKmNow) / kmPerDay) : Number.POSITIVE_INFINITY;

  const dateByKm = new Date(now);
  dateByKm.setDate(dateByKm.getDate() + Math.max(0, daysToKm));

  const dateByMonths = new Date(last.dataOs);
  dateByMonths.setMonth(dateByMonths.getMonth() + maxMonths);

  const predicted = dateByKm < dateByMonths ? dateByKm : dateByMonths;
  const daysUntil = Math.ceil((predicted.getTime() - now.getTime()) / 86_400_000);

  const attention =
    daysUntil <= attentionDays || estimatedKmNow >= targetKm;

  return {
    status: attention ? 'ATENCAO' : 'OK',
    kmPerDay,
    estimatedKmNow,
    predictedDate: predicted,
    daysUntil,
    attention,
    targetKm,
  };
}
