import { PrismaClient } from '@prisma/client';
import { auditContext } from '@/lib/audit-context';

const globalForPrisma = globalThis;

const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

const SKIP_AUDIT = new Set(['AuditLog', 'OutboxMessage']);

/** @type {Record<string, string>} */
const DELEGATE = {
  Usuario: 'usuario',
  Cliente: 'cliente',
  Veiculo: 'veiculo',
  Funcionario: 'funcionario',
  Produto: 'produto',
  OrdemServico: 'ordemServico',
  OrdemServicoItem: 'ordemServicoItem',
  EspecificacaoVeiculo: 'especificacaoVeiculo',
  ChecklistItemOS: 'checklistItemOS',
  OcorrenciaOS: 'ocorrenciaOS',
  TabelaPontuacao: 'tabelaPontuacao',
  PontuacaoOS: 'pontuacaoOS',
  TipoOleo: 'tipoOleo',
  ClassificacaoVeiculo: 'classificacaoVeiculo',
  TipoFluido: 'tipoFluido',
  ClassificacaoAPI: 'classificacaoAPI',
  ClassificacaoSAE: 'classificacaoSAE',
  Combustivel: 'combustivel',
  MarcaVeiculo: 'marcaVeiculo',
  TipoTransmissao: 'tipoTransmissao',
};

/** @type {Record<string, Set<string>>} */
const SENSITIVE_FIELDS = {
  Produto: new Set(['varejo', 'promo', 'balcao', 'atacado', 'frota', 'estoque', 'estoqueMinimo', 'descricao', 'categoria', 'codigo']),
  OrdemServico: new Set(['situacao', 'kmAtual', 'kmProximo', 'previsaoRetorno', 'tabelaPreco', 'matricula', 'bloqueada', 'tipoKm', 'formaPagamento', 'desconto']),
  Cliente: new Set(['nome', 'cpfCnpj', 'email', 'telefone', 'telefoneWhatsapp']),
  Veiculo: new Set(['placa', 'modelo', 'motor', 'ano', 'clienteId']),
  Usuario: new Set(['nome', 'login', 'perfil', 'matricula']),
  OrdemServicoItem: new Set(['quantidade', 'valorUnit', 'produtoId', 'tabelaUsada']),
  Funcionario: new Set(['nome', 'cargo', 'status', 'cpf']),
  TabelaPontuacao: new Set(['servico', 'pontosTR', 'pontosOK', 'categoria']),
};

function valJson(v) {
  return JSON.parse(JSON.stringify(v ?? null));
}

function diffSensitive(before, after, keys) {
  const diff = {};
  for (const key of keys) {
    const b = before?.[key];
    const a = after?.[key];
    if (JSON.stringify(b) !== JSON.stringify(a)) {
      diff[key] = { antes: valJson(b), depois: valJson(a) };
    }
  }
  return Object.keys(diff).length ? diff : null;
}

function snapshotCreate(result, keys) {
  const diff = {};
  for (const key of keys) {
    if (result[key] !== undefined) diff[key] = { antes: null, depois: valJson(result[key]) };
  }
  return Object.keys(diff).length ? diff : null;
}

function snapshotDelete(before, keys) {
  const diff = {};
  for (const key of keys) {
    diff[key] = { antes: valJson(before?.[key]), depois: null };
  }
  return Object.keys(diff).length ? diff : null;
}

function resolveEntidadeId(model, result, args) {
  if (result?.id != null) return String(result.id);
  if (result?.matricula != null) return String(result.matricula);
  if (args?.where?.id != null) return String(args.where.id);
  if (args?.where?.matricula != null) return String(args.where.matricula);
  return 'ERR';
}

prisma.$use(async (params, next) => {
  const model = params.model;
  if (!model || SKIP_AUDIT.has(model)) {
    return next(params);
  }

  const delegate = DELEGATE[model];
  const sensitiveKeys = SENSITIVE_FIELDS[model];
  let before = null;

  if (delegate && sensitiveKeys && (params.action === 'update' || params.action === 'delete')) {
    const where = params.args?.where;
    if (where && (where.id != null || where.matricula != null)) {
      try {
        before = await prisma[delegate].findUnique({ where });
      } catch {
        before = null;
      }
    }
  }

  const result = await next(params);

  if (!['create', 'update', 'delete'].includes(params.action)) {
    return result;
  }

  const ctx = auditContext.getStore();
  const entidadeId = resolveEntidadeId(model, result, params.args);

  let diff = null;
  if (sensitiveKeys) {
    if (params.action === 'update' && before) {
      diff = diffSensitive(before, result, sensitiveKeys);
    } else if (params.action === 'create' && result) {
      diff = snapshotCreate(result, sensitiveKeys);
    } else if (params.action === 'delete' && before) {
      diff = snapshotDelete(before, sensitiveKeys);
    }
  }

  try {
    await prisma.auditLog.create({
      data: {
        acao: params.action.toUpperCase(),
        entidade: model,
        entidadeId,
        usuarioId: ctx?.userId ?? null,
        ip: ctx?.ip ?? null,
        userAgent: ctx?.userAgent ?? null,
        diff: diff ?? undefined,
      },
    });
  } catch (err) {
    console.error('Falha ao auditar:', err);
  }

  return result;
});

export default prisma;
