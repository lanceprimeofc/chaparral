'use client'
import { useState, useEffect, useCallback } from 'react'
import { Search, Plus, Trash2, Calendar, User, Car, Lock } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import OSForm from '@/components/os/OSForm'
import OSDetail from '@/components/os/OSDetail'

export default function OSPage() {
  const [ordens, setOrdens] = useState([])
  const [user, setUser] = useState(null)
  const [search, setSearch] = useState('')
  const [filterSituacao, setFilterSituacao] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [selectedOs, setSelectedOs] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchOS = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/os?q=${search}&situacao=${filterSituacao}`)
      if (res.ok) setOrdens(await res.json())
    } finally {
      setLoading(false)
    }
  }, [search, filterSituacao])

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => { if (data) setUser(data) })
      .catch(() => {})
    fetchOS()
  }, [fetchOS])

  async function handleDelete(id) {
    if (!confirm('Certeza que deseja excluir esta OS?')) return
    await fetch(`/api/os?id=${id}`, { method: 'DELETE' })
    setSelectedOs(null)
    fetchOS()
  }

  function calcTotal(os) {
    if (!os.itens) return 0
    const sub = os.itens.reduce((sum, item) => sum + item.quantidade * item.valorUnit, 0)
    return sub - (os.desconto || 0)
  }

  // Se mostrar form de nova OS
  if (showForm) return <OSForm onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); fetchOS() }} user={user} />
  
  // Se mostrar detalhes
  if (selectedOs) return <OSDetail os={selectedOs} onBack={() => setSelectedOs(null)} onUpdate={() => { fetchOS(); setSelectedOs(null) }} onDelete={() => handleDelete(selectedOs.id)} user={user} />

  // Lista
  return (
    <div className="p-8 max-w-[1600px] mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">Ordens de Serviço</h2>
          <p className="text-slate-500 mt-1">Gerencie os atendimentos do centro automotivo</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-5 py-2.5 bg-orange-600 text-white font-bold rounded-xl hover:bg-orange-700 transition-colors shadow-lg shadow-orange-500/20">
            <Plus size={20} /> Nova O.S.
          </button>
        </div>
      </motion.div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[500px]">
        {/* Filtros */}
        <div className="p-4 border-b border-slate-100 flex flex-wrap gap-4 bg-slate-50/50">
          <div className="relative flex-1 min-w-[300px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input type="text" placeholder="Buscar por placa ou cliente..." value={search} onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500" />
          </div>
          <select value={filterSituacao} onChange={(e) => setFilterSituacao(e.target.value)}
            className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500/20">
            <option value="">Todas as situações</option>
            <option value="Aberta">Em Aberto</option>
            <option value="Finalizada">Finalizadas</option>
            <option value="Cancelada">Canceladas</option>
          </select>
        </div>

        {/* Lista Grid */}
        <div className="flex-1 p-6">
          {loading ? (
            <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin"></div></div>
          ) : ordens.length === 0 ? (
            <div className="text-center py-20 text-slate-400">Nenhuma OS encontrada.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {ordens.map((os) => (
                <motion.div key={os.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                  onClick={() => setSelectedOs(os)}
                  className="bg-white border border-slate-200 rounded-xl p-5 hover:border-orange-300 hover:shadow-md transition-all cursor-pointer group flex flex-col relative overflow-hidden">
                  
                  {/* Status Tag */}
                  <div className="absolute top-0 right-0">
                    <div className={cn("px-3 py-1 text-[10px] font-black tracking-wider uppercase rounded-bl-xl",
                      os.situacao === 'Aberta' ? 'bg-blue-100 text-blue-700' :
                      os.situacao === 'Finalizada' ? 'bg-emerald-100 text-emerald-700' :
                      'bg-red-100 text-red-700'
                    )}>
                      {os.situacao}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-slate-500 shrink-0">
                      <Car size={24} />
                    </div>
                    <div className="min-w-0 pr-16">
                      <div className="font-mono font-bold text-lg text-slate-900 truncate">{os.veiculo?.placa}</div>
                      <div className="text-xs text-slate-500 truncate">{os.veiculo?.modelo} • {os.veiculo?.cliente?.nome}</div>
                    </div>
                  </div>

                  <div className="flex-1"></div>

                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
                    <div className="text-xs text-slate-500 font-medium space-y-1">
                      <div className="flex items-center gap-1.5"><Calendar size={12} /> {new Date(os.dataOs).toLocaleDateString('pt-BR')}</div>
                      <div className="flex items-center gap-1.5"><User size={12} /> {os.funcionario?.nome || os.matricula}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-slate-400 font-medium mb-0.5">Total</div>
                      <div className="font-mono font-bold text-lg text-slate-800 flex items-center gap-1">
                        {os.bloqueada && <Lock size={14} className="text-amber-500" />}
                        R$ {calcTotal(os).toFixed(2)}
                      </div>
                    </div>
                  </div>

                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
