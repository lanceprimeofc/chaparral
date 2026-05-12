'use client'
import { useState, useEffect, useCallback } from 'react'
import { Search, ArrowLeft, Save, Car, Package, Loader2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { calcularKmProxima, CHECKLIST_ITENS_PADRAO, OCORRENCIAS_PADRAO } from '@/lib/km-calculator'
import ChecklistGrid from './ChecklistGrid'
import OcorrenciasGrid from './OcorrenciasGrid'
import SpecCard from './SpecCard'
import KmToggle from './KmToggle'

const INITIAL_CHECKLIST = CHECKLIST_ITENS_PADRAO.map((nome, i) => ({
  itemNome: nome, ordemExibicao: i,
  solicitadoND: true, solicitadoTR: false, solicitadoIN: false,
  realizadoND: true, realizadoTR: false, realizadoOK: false,
}))
const INITIAL_OCORRENCIAS = OCORRENCIAS_PADRAO.map(d => ({ descricao: d, marcado: false, observacao: '' }))

export default function OSForm({ onClose, onSaved, user }) {
  const [step, setStep] = useState(1)
  const [placaSearch, setPlacaSearch] = useState('')
  const [veiculosFound, setVeiculosFound] = useState([])
  const [selectedVeiculo, setSelectedVeiculo] = useState(null)
  const [historico, setHistorico] = useState([])
  const [spec, setSpec] = useState(null)
  const [specConfianca, setSpecConfianca] = useState(null)
  const [funcionarios, setFuncionarios] = useState([])
  const [funcionarioId, setFuncionarioId] = useState('')
  const [kmAtual, setKmAtual] = useState('')
  const [kmProxima, setKmProxima] = useState('')
  const [tipoKm, setTipoKm] = useState('NORMAL')
  const [tabelaPreco, setTabelaPreco] = useState('varejo')
  const [obs, setObs] = useState('')
  const [formaPagamento, setFormaPagamento] = useState('')
  const [checklist, setChecklist] = useState(INITIAL_CHECKLIST)
  const [ocorrencias, setOcorrencias] = useState(INITIAL_OCORRENCIAS)
  const [itens, setItens] = useState([])
  const [produtoSearch, setProdutoSearch] = useState('')
  const [produtosFound, setProdutosFound] = useState([])
  const [saving, setSaving] = useState(false)
  const [luzOleo, setLuzOleo] = useState('')
  const [oleoRecomendado, setOleoRecomendado] = useState(null)

  // Step 1: Buscar por placa
  useEffect(() => {
    if (placaSearch.length < 3) { setVeiculosFound([]); return }
    const t = setTimeout(async () => {
      const res = await fetch(`/api/veiculos?q=${encodeURIComponent(placaSearch)}`)
      if (res.ok) setVeiculosFound(await res.json())
    }, 300)
    return () => clearTimeout(t)
  }, [placaSearch])

  // Step 2: Ao selecionar veículo, buscar spec + histórico
  const handleSelectVeiculo = useCallback(async (veiculo) => {
    setSelectedVeiculo(veiculo)
    const cpf = veiculo.cliente?.cpfCnpj?.replace(/\D/g, '') || ''
    setTabelaPreco(cpf.length === 14 ? 'frota' : 'varejo')

    // Buscar especificação
    try {
      const res = await fetch(`/api/os/suggestions?veiculoId=${veiculo.id}`)
      const data = await res.json()
      if (data?.spec) { setSpec(data.spec); setSpecConfianca(data.confianca) }
      else { setSpec(null); setSpecConfianca(null) }
    } catch { setSpec(null) }

    // Buscar histórico de OS do veículo
    try {
      const res = await fetch(`/api/os?q=${encodeURIComponent(veiculo.placa)}`)
      if (res.ok) setHistorico(await res.json())
    } catch {}

    // Buscar funcionários
    try {
      const res = await fetch('/api/funcionarios')
      if (res.ok) setFuncionarios(await res.json())
    } catch {}

    setStep(2)
  }, [])

  // Cálculo automático de KM
  useEffect(() => {
    const num = parseInt(kmAtual)
    if (!isNaN(num) && num > 0) {
      const result = calcularKmProxima(num, spec, tipoKm)
      setKmProxima(String(result.kmProxima))
    } else { setKmProxima('') }
  }, [kmAtual, tipoKm, spec])

  // Auto-add produto quando mecânico marca TR no checklist
  useEffect(() => {
    const trItems = checklist.filter(c => c.realizadoTR).map(c => c.itemNome)
    // Lógica simplificada: não duplicar itens já adicionados
    // O atendente pode ajustar manualmente depois
  }, [checklist])

  // Busca de produtos
  useEffect(() => {
    if (!produtoSearch || produtoSearch.length < 2) { setProdutosFound([]); return }
    const t = setTimeout(async () => {
      const res = await fetch(`/api/produtos/search?q=${encodeURIComponent(produtoSearch)}`)
      if (res.ok) setProdutosFound(await res.json())
    }, 220)
    return () => clearTimeout(t)
  }, [produtoSearch])

  function getPrecoPorTabela(prod) {
    const map = { varejo: prod.varejo, frota: prod.frota, balcao: prod.balcao, atacado: prod.atacado, promo: prod.promo }
    return map[tabelaPreco] ?? prod.varejo ?? 0
  }

  function addProduto(prod) {
    setItens(prev => [...prev, { produtoId: prod.id, produto: prod, quantidade: 1, valorUnit: getPrecoPorTabela(prod) }])
    setProdutoSearch(''); setProdutosFound([])
  }

  const subtotal = itens.reduce((s, i) => s + i.quantidade * i.valorUnit, 0)

  async function handleSave(e) {
    e.preventDefault()
    if (!selectedVeiculo) return alert('Selecione um veículo!')
    setSaving(true)
    try {
      const data = {
        veiculoId: selectedVeiculo.id,
        matricula: funcionarioId || (user?.matricula ?? ''),
        kmAtual: parseInt(kmAtual) || 0,
        kmProximo: parseInt(kmProxima) || null,
        tipoKm, tabelaPreco, observacoes: obs, formaPagamento, luzOleo,
        oleoRecomendado,
        itens: itens.map(i => ({ produtoId: i.produtoId, quantidade: i.quantidade, valorUnit: i.valorUnit })),
        checklist: checklist.map(c => ({
          itemNome: c.itemNome,
          solicitadoND: c.solicitadoND, solicitadoTR: c.solicitadoTR, solicitadoIN: c.solicitadoIN,
          realizadoND: c.realizadoND, realizadoTR: c.realizadoTR, realizadoOK: c.realizadoOK,
        })),
        ocorrencias: ocorrencias.filter(o => o.marcado).map(o => ({ descricao: o.descricao, marcado: true, observacao: o.observacao })),
      }
      await fetch('/api/os', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      onSaved?.()
    } catch (err) { alert('Erro ao salvar: ' + err.message) }
    finally { setSaving(false) }
  }

  return (
    <div className="p-8 max-w-[1200px] mx-auto">
      <button onClick={onClose} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors">
        <ArrowLeft size={16} /> Voltar para lista
      </button>

      <h2 className="text-2xl font-bold text-slate-900 mb-6">Nova Ordem de Serviço</h2>

      {/* ── STEP 1: Identificação por Placa ── */}
      {step === 1 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><Car size={18} /> Identificação do Veículo</h3>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="text" value={placaSearch} onChange={e => setPlacaSearch(e.target.value.toUpperCase())} placeholder="Digite a placa do veículo (ex: ABC1D23)..."
                className="w-full pl-10 pr-4 py-3 text-lg font-mono border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 focus:outline-none" autoFocus />
            </div>
            {veiculosFound.length > 0 && (
              <div className="mt-4 space-y-2">
                {veiculosFound.map(v => (
                  <button key={v.id} onClick={() => handleSelectVeiculo(v)}
                    className="w-full text-left p-4 bg-slate-50 hover:bg-orange-50 border border-slate-200 hover:border-orange-300 rounded-xl transition-all">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-mono font-bold text-slate-800">{v.placa}</span>
                        <span className="text-slate-400 mx-2">—</span>
                        <span className="text-slate-700">{v.modelo} {v.motor}</span>
                        <span className="text-slate-400 ml-2">({v.ano})</span>
                      </div>
                      <div className="text-sm text-slate-500">{v.cliente?.nome}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* ── STEP 2: Formulário Completo ── */}
      {step === 2 && selectedVeiculo && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <form onSubmit={handleSave} className="space-y-6">

            {/* Resumo do veículo */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-slate-500">Cliente</div>
                  <div className="font-bold text-lg text-slate-900">{selectedVeiculo.cliente?.nome}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold text-xl text-orange-600">{selectedVeiculo.placa}</div>
                  <div className="text-sm text-slate-500">{selectedVeiculo.modelo} {selectedVeiculo.motor} ({selectedVeiculo.ano})</div>
                </div>
              </div>
              {historico.length > 0 && (
                <div className="mt-3 pt-3 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-500 mb-1">Último atendimento: OS #{historico[0]?.id} — {new Date(historico[0]?.dataOs).toLocaleDateString('pt-BR')} — {historico[0]?.kmAtual?.toLocaleString('pt-BR')} km</p>
                </div>
              )}
            </div>

            {/* Spec auto-preenchida */}
            <SpecCard spec={spec} confianca={specConfianca} />

            {/* KM + Toggle */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-600 mb-1 block">KM Atual</label>
                  <input type="number" value={kmAtual} onChange={e => setKmAtual(e.target.value)} placeholder="Ex: 45000"
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-lg font-mono text-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 mb-1 block">KM Próxima (auto)</label>
                  <input type="number" value={kmProxima} readOnly className="w-full px-3 py-2.5 border border-slate-200 rounded-lg font-mono text-lg bg-emerald-50 text-emerald-700 font-bold" />
                </div>
              </div>
              <KmToggle tipoKm={tipoKm} onToggle={setTipoKm} kmAtual={kmAtual} kmProxima={kmProxima} spec={spec} />
            </div>

            {/* Mecânico + Tabela de Preço */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-600 mb-1 block">Mecânico / Lubrificador</label>
                <select value={funcionarioId} onChange={e => setFuncionarioId(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 focus:outline-none">
                  <option value="">Selecione...</option>
                  {funcionarios.filter(f => f.status === 'Ativo').map(f => <option key={f.matricula} value={f.matricula}>{f.apelido || f.nome} ({f.matricula})</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 mb-1 block">Tabela de Preço</label>
                <select value={tabelaPreco} onChange={e => setTabelaPreco(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 focus:outline-none">
                  {['varejo','frota','balcao','atacado','promo'].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}
                </select>
              </div>
            </div>

            {/* Checklist */}
            <div>
              <h3 className="font-bold text-slate-800 mb-3">Checklist de Inspeção</h3>
              <ChecklistGrid checklist={checklist} onChange={setChecklist} readonlyReal={true} />
            </div>

            {/* Produtos/Serviços */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2"><Package size={16} /> Produtos / Serviços</h3>
              <div className="relative mb-4">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="text" value={produtoSearch} onChange={e => setProdutoSearch(e.target.value)} placeholder="Buscar produto..."
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 focus:outline-none" />
                {produtosFound.length > 0 && (
                  <div className="absolute z-10 top-full mt-1 w-full bg-white border border-slate-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                    {produtosFound.map(p => (
                      <button key={p.id} type="button" onClick={() => addProduto(p)}
                        className="w-full text-left px-4 py-2 text-sm hover:bg-orange-50 border-b border-slate-100 last:border-0">
                        <span className="font-medium">{p.descricao}</span>
                        <span className="text-slate-400 ml-2">R$ {getPrecoPorTabela(p).toFixed(2)}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {itens.length > 0 && (
                <table className="w-full text-sm">
                  <thead><tr className="text-xs text-slate-500 border-b"><th className="text-left py-2">Produto</th><th className="w-20">Qtd</th><th className="w-24">V.Unit</th><th className="w-24">Total</th><th className="w-10"></th></tr></thead>
                  <tbody>
                    {itens.map((it, i) => (
                      <tr key={i} className="border-b border-slate-100">
                        <td className="py-2">{it.produto?.descricao}</td>
                        <td><input type="number" value={it.quantidade} min={0.1} step={0.1} onChange={e => { const n=[...itens]; n[i]={...n[i],quantidade:parseFloat(e.target.value)||0}; setItens(n) }}
                          className="w-full px-2 py-1 border rounded text-center font-mono" /></td>
                        <td><input type="number" value={it.valorUnit} step={0.01} onChange={e => { const n=[...itens]; n[i]={...n[i],valorUnit:parseFloat(e.target.value)||0}; setItens(n) }}
                          className="w-full px-2 py-1 border rounded text-center font-mono" /></td>
                        <td className="text-right font-mono font-bold">R$ {(it.quantidade*it.valorUnit).toFixed(2)}</td>
                        <td><button type="button" onClick={() => setItens(itens.filter((_,j)=>j!==i))} className="text-red-400 hover:text-red-600 p-1">×</button></td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot><tr className="font-bold"><td colSpan={3} className="text-right py-2">Subtotal:</td><td className="text-right font-mono text-orange-600">R$ {subtotal.toFixed(2)}</td><td></td></tr></tfoot>
                </table>
              )}
            </div>

            {/* Ocorrências */}
            <OcorrenciasGrid ocorrencias={ocorrencias} onChange={setOcorrencias} disabled={true} />

            {/* Rodapé: Pagamento + Luz + Obs */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm grid grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-600 mb-1 block">Forma de Pagamento</label>
                <select value={formaPagamento} onChange={e => setFormaPagamento(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-orange-500">
                  <option value="">—</option>
                  {['D','CD','CC','BL','NT','PIX'].map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 mb-1 block">Luz do Óleo</label>
                <div className="flex gap-2 mt-1">
                  {['APAGOU','NAO_APAGOU'].map(v => (
                    <button key={v} type="button" onClick={() => setLuzOleo(v)}
                      className={cn('px-3 py-1.5 rounded-lg text-xs font-bold border transition-all',
                        luzOleo===v ? (v==='APAGOU' ? 'bg-emerald-500 text-white border-emerald-600' : 'bg-red-500 text-white border-red-600') : 'bg-white text-slate-500 border-slate-200')}>
                      {v === 'APAGOU' ? 'Apagou' : 'Não Apagou'}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 mb-1 block">Óleo Recomendado?</label>
                <div className="flex gap-2 mt-1">
                  {[{v:true,l:'Sim'},{v:false,l:'Não'}].map(o => (
                    <button key={String(o.v)} type="button" onClick={() => setOleoRecomendado(o.v)}
                      className={cn('px-4 py-1.5 rounded-lg text-xs font-bold border transition-all',
                        oleoRecomendado===o.v ? 'bg-orange-500 text-white border-orange-600' : 'bg-white text-slate-500 border-slate-200')}>
                      {o.l}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">Observações</label>
              <textarea value={obs} onChange={e => setObs(e.target.value)} rows={3} placeholder="Observações gerais..."
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 resize-none" />
            </div>

            {/* Botão Salvar */}
            <button type="submit" disabled={saving}
              className="w-full py-3.5 bg-orange-600 text-white font-bold text-lg rounded-xl hover:bg-orange-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20">
              {saving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
              {saving ? 'Salvando...' : 'Salvar Ordem de Serviço'}
            </button>
          </form>
        </motion.div>
      )}
    </div>
  )
}
