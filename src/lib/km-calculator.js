/**
 * Calcula KM Próxima baseado na especificação do veículo e tipo de uso.
 *
 * Regra de negócio:
 * - Toggle manual Normal/Severo (default: Normal)
 * - Normal usa spec.kmNormal (tipicamente 10.000 km)
 * - Severo usa spec.kmSevero (tipicamente 5.000 km)
 * - Se não houver spec, fallback para 10.000 / 5.000
 *
 * @param {number} kmAtual - Quilometragem atual do veículo
 * @param {object|null} spec - EspecificacaoVeiculo do Prisma (pode ser null)
 * @param {'NORMAL'|'SEVERO'} tipoKm - Tipo de uso selecionado pelo mecânico
 * @returns {{ kmProxima: number, intervalo: number, tipo: string }}
 */
export function calcularKmProxima(kmAtual, spec, tipoKm = 'NORMAL') {
  const fallbackNormal = 10000;
  const fallbackSevero = 5000;

  if (!kmAtual || isNaN(kmAtual)) {
    return { kmProxima: 0, intervalo: 0, tipo: tipoKm };
  }

  let intervalo;
  if (tipoKm === 'SEVERO') {
    intervalo = spec?.kmSevero ?? fallbackSevero;
  } else {
    intervalo = spec?.kmNormal ?? fallbackNormal;
  }

  return {
    kmProxima: kmAtual + intervalo,
    intervalo,
    tipo: tipoKm,
  };
}

/**
 * Constantes usadas no formulário de OS
 */
export const CHECKLIST_ITENS_PADRAO = [
  'Óleo do Carter',
  'Filtro de Óleo',
  'Óleo Câmbio Manual',
  'Óleo Câmbio Automático',
  'Diferencial Dianteiro',
  'Diferencial Traseiro',
  'Filtro de Ar',
  'Filtro de Combustível',
  'Filtro de Ar Condic.',
  'Fluido de Freio',
  'Fluido Hidráulico',
  'Palheta',
  'Arrefecimento',
  'Filtro de Câmbio Automático',
  'Lubrificação',
  'Tapete',
  'Redução',
  'Higienizador',
  'Bateria',
];

export const OCORRENCIAS_PADRAO = [
  'Borra no Motor',
  'Vazamento no Motor',
  'Vazamento no Câmbio',
  'Vazamento no Diferencial Dianteiro',
  'Vazamento no Diferencial Traseiro',
  'Bujão do Carter Luído',
  'Rosca do Carter Luída',
  'Utilização de Limpa Carter Autorizado',
  'Conector de Filtro Combst. com Defeito',
  'Arruela Desgastada',
  'Caixa do Filtro de Ar com Defeito',
  'Desistência do Cliente Fila',
  'Protetor do Carter Avariado',
  'Barulho Estranho no Motor',
  'Vareta do Óleo Avariada',
  'Coifa Rasgada',
  'Bujão do Câmbio Luído',
  'Bujão do Diferencial Luído',
  'Protetor do Carter sem Parafuso',
  'Rosca do Câmbio Luído',
  'Rosca do Diferencial Luída',
  'Tampa do Ar Condicionado Avariada',
  'Churrasqueira Solta',
  'Mangote do Filtro de Ar do Motor Rasgado',
  'Parafuso da Proteção do Motor Quebrado',
  'Protetor do Carter Sem Parafuso',
  'Rosca da Diferencial Luída',
  'Tampa da Diferencial Quebrada',
  'Vareta do Câmbio Avariada',
  'Luz do Óleo Acessa ou Mensagem no Computador',
];
