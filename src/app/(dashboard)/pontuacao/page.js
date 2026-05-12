'use client'
import { useState, useEffect, useCallback, useMemo } from 'react'
import { Trophy, Medal, Star, TrendingUp, Calendar } from 'lucide-react'
import { motion } from 'framer-motion'
import EditableDataGrid from '@/components/EditableDataGrid'
import { cn } from '@/lib/utils'
import { gerarRelatorioProdutividade } from '@/app/actions/calcular-pontuacao'

// ─── Tab: Tabela de Regras ───────────────────────────────
const PONTUACAO_COLUMNS = [
  { accessorKey: 'id', header: 'ID', size: 50, meta: { readOnly: true } },
  { accessorKey: 'servico', header: 'Serviço / Produto', size: 220 },
  { accessorKey: 'pontosTR', header: 'Pontos TR (Troca)', size: 140, meta: { type: 'number' } },
  { accessorKey: 'pontosOK', header: 'Pontos OK (Inspeção)', size: 140, meta: { type: 'number' } },
  {
    accessorKey: 'categoria', header: 'Categoria', size: 140,
    meta: {
      type: 'select',
      options: [
        { value: 'servico', label: 'Serviço' },
        { value: 'tipo_veiculo', label: 'Tipo Veículo' },
        { value: 'extra', label: 'Extra' },
      ],
    },
  },
]

export default function PontuacaoPage() {
  const [tab, setTab] = useState('regras') // regras | relatorio
  const [regras, setRegras] = useState([])
  const [ranking, setRanking] = useState([])
  const [loading, setLoading] = useState(true)
  const [mesRef, setMesRef] = useState(() => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  })

  // Buscar regras de pontuação
  const fetchRegras = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/tabelas-auxiliares?tabela=TabelaPontuacao')
      if (res.ok) setRegras(await res.json())
    } finally {
      setLoading(false)
    }
  }, [])

  // Buscar relatório mensal
  const fetchRelatorio = useCallback(async () => {
    setLoading(true)
    try {
      const result = await gerarRelatorioProdutividade(mesRef)
      if (result.ok) setRanking(result.ranking)
    } finally {
      setLoading(false)
    }
  }, [mesRef])

  useEffect(() => {
    if (tab === 'regras') fetchRegras()
    else fetchRelatorio()
  }, [tab, fetchRegras, fetchRelatorio])

  // Handlers para edição das regras
  const handleSaveRow = useCallback(async (rowIndex, rowData, columnId, value) => {
    if (!rowData.id) return
    await fetch('/api/tabelas-auxiliares', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tabela: 'TabelaPontuacao', id: rowData.id, data: { [columnId]: value } }),
    })
    setRegras((prev) => prev.map((r, i) => (i === rowIndex ? { ...r, [columnId]: value } : r)))
  }, [])

  const handleDeleteRow = useCallback(async (rowIndex, rowData) => {
    if (!rowData.id) return
    await fetch(`/api/tabelas-auxiliares?tabela=TabelaPontuacao&id=${rowData.id}`, { method: 'DELETE' })
    setRegras((prev) => prev.filter((_, i) => i !== rowIndex))
  }, [])

  const handleAddRow = useCallback(async () => {
    const res = await fetch('/api/tabelas-auxiliares', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tabela: 'TabelaPontuacao', data: { servico: '', pontosTR: 0, pontosOK: 0, categoria: 'servico' } }),
    })
    if (res.ok) {
      const created = await res.json()
      setRegras((prev) => [...prev, created])
    }
  }, [])

  const totalPontosGeral = useMemo(() => ranking.reduce((s, r) => s + r.totalPontos, 0), [ranking])

  return (
    <div className="p-8 max-w-[1600px] mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h2 className="flex items-center gap-3 text-3xl font-bold tracking-tight text-slate-900">
          <div className="p-2.5 bg-orange-500/10 rounded-xl text-orange-600">
            <Trophy size={28} />
          </div>
          Pontuação & Produtividade
        </h2>
        <p className="text-slate-500 mt-2 ml-14">
          Gamificação da equipe — pontos por serviço realizado e relatório mensal
        </p>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setTab('regras')}
          className={cn(
            'flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all',
            tab === 'regras'
              ? 'bg-orange-600 text-white shadow-md shadow-orange-500/20'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          )}
        >
          <Star size={16} /> Tabela de Regras
        </button>
        <button
          onClick={() => setTab('relatorio')}
          className={cn(
            'flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all',
            tab === 'relatorio'
              ? 'bg-orange-600 text-white shadow-md shadow-orange-500/20'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          )}
        >
          <TrendingUp size={16} /> Relatório Mensal
        </button>
      </div>

      {/* TAB: Regras de Pontuação */}
      {tab === 'regras' && (
        <EditableDataGrid
          columns={PONTUACAO_COLUMNS}
          data={regras}
          onSaveRow={handleSaveRow}
          onDeleteRow={handleDeleteRow}
          onAddRow={handleAddRow}
          title="Regras de Pontuação por Serviço"
          icon={<Star size={22} />}
          loading={loading}
          emptyMessage="Nenhuma regra cadastrada"
        />
      )}

      {/* TAB: Relatório Mensal */}
      {tab === 'relatorio' && (
        <div className="space-y-6">
          {/* Seletor de mês */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex items-center gap-4">
            <Calendar size={20} className="text-orange-500" />
            <label className="text-sm font-semibold text-slate-700">Mês de Referência:</label>
            <input
              type="month"
              value={mesRef}
              onChange={(e) => setMesRef(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
            />
            <div className="flex-1" />
            <div className="text-sm text-slate-500">
              Total geral: <span className="font-bold text-orange-600">{totalPontosGeral} pontos</span>
            </div>
          </div>

          {/* Ranking */}
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin w-8 h-8 border-4 border-orange-200 border-t-orange-600 rounded-full" />
            </div>
          ) : ranking.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 border border-slate-200 text-center text-slate-400">
              <Trophy size={48} className="mx-auto mb-4 opacity-30" />
              <p className="font-medium">Nenhuma pontuação registrada para {mesRef}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {ranking.map((mec, idx) => {
                const medals = ['🥇', '🥈', '🥉']
                return (
                  <motion.div
                    key={mec.matricula}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className={cn(
                      'bg-white rounded-2xl border shadow-sm overflow-hidden transition-all hover:shadow-md',
                      idx === 0 && 'border-yellow-300 bg-gradient-to-r from-yellow-50/50 to-white',
                      idx === 1 && 'border-slate-300',
                      idx === 2 && 'border-amber-200',
                      idx > 2 && 'border-slate-200'
                    )}
                  >
                    <div className="p-5 flex items-center gap-5">
                      {/* Posição */}
                      <div className={cn(
                        'w-12 h-12 rounded-xl flex items-center justify-center text-xl font-black shrink-0',
                        idx === 0 && 'bg-yellow-100 text-yellow-700',
                        idx === 1 && 'bg-slate-100 text-slate-600',
                        idx === 2 && 'bg-amber-100 text-amber-700',
                        idx > 2 && 'bg-slate-50 text-slate-400'
                      )}>
                        {medals[idx] || `${idx + 1}º`}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-slate-900 text-lg">{mec.nome}</div>
                        <div className="text-sm text-slate-500 flex items-center gap-3 mt-0.5">
                          <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-xs">{mec.matricula}</span>
                          {mec.apelido && <span className="text-slate-400">({mec.apelido})</span>}
                          <span>{mec.totalOS} OS{mec.totalOS !== 1 ? 's' : ''}</span>
                          <span>~{mec.mediaPorOS} pts/OS</span>
                        </div>
                      </div>

                      {/* Pontuação */}
                      <div className="text-right shrink-0">
                        <div className={cn(
                          'text-3xl font-black tabular-nums',
                          idx === 0 ? 'text-yellow-600' : 'text-orange-600'
                        )}>
                          {mec.totalPontos}
                        </div>
                        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">pontos</div>
                      </div>
                    </div>

                    {/* Detalhes expandidos (últimas OS) */}
                    {mec.detalhes?.length > 0 && (
                      <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3">
                        <div className="flex flex-wrap gap-2">
                          {mec.detalhes.slice(0, 8).map((d) => (
                            <span key={d.osId} className="text-xs bg-white border border-slate-200 px-2.5 py-1 rounded-md font-mono text-slate-600">
                              OS #{d.osId} → {d.pontos} pts
                            </span>
                          ))}
                          {mec.detalhes.length > 8 && (
                            <span className="text-xs text-slate-400 px-2 py-1">
                              +{mec.detalhes.length - 8} mais
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
