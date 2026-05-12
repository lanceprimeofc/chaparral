'use client'
import { useState } from 'react'
import { ArrowLeft, CheckCircle, XCircle, Trash2, ShieldAlert, FileText, Calendar, User, Check, X, Clock } from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import ChecklistGrid from './ChecklistGrid'
import OcorrenciasGrid from './OcorrenciasGrid'
import SupervisorModal from './SupervisorModal'

export default function OSDetail({ os, onBack, onUpdate, onDelete, user }) {
  const [showSupervisor, setShowSupervisor] = useState(false)
  const [checklist, setChecklist] = useState(os.checklist || [])
  const [ocorrencias, setOcorrencias] = useState(os.ocorrencias || [])

  useEffect(() => {
    setChecklist(os.checklist || [])
    setOcorrencias(os.ocorrencias || [])
  }, [os])

  const isUser = user?.perfil === 'user'

  async function handleSituacao(novaSituacao) {
    if (os.bloqueada && novaSituacao !== 'Aberta') {
      alert('OS bloqueada! Solicite desbloqueio de um supervisor primeiro.')
      return
    }
    if (!confirm(`Mudar situação para ${novaSituacao}?`)) return
    
    try {
      const res = await fetch(`/api/os?id=${os.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ situacao: novaSituacao })
      })
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Erro ao alterar situação')
      }
      onUpdate()
    } catch(e) {
      alert(e.message)
    }
  }

  async function handleAvançarFluxo(novoStatusFluxo) {
    if (!confirm(`Avançar OS para: ${novoStatusFluxo.replace('_', ' ')}?`)) return
    
    let updateData = { statusFluxo: novoStatusFluxo }
    // Gravar matrícula de quem avançou cada etapa
    if (novoStatusFluxo === 'AGUARDANDO_CONFERENCIA') updateData.separadoPor = user?.matricula || ''
    if (novoStatusFluxo === 'EM_EXECUCAO') {
      updateData.conferidoPor = user?.matricula || ''
      updateData.dataConferencia = new Date()
    }
    if (novoStatusFluxo === 'FINALIZADA') {
      updateData.revisadoPor = user?.matricula || ''
      updateData.checklist = checklist
      updateData.ocorrencias = ocorrencias.filter(o => o.marcado)
    }

    try {
      const res = await fetch(`/api/os?id=${os.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
      })
      if (!res.ok) throw new Error('Erro ao avançar fluxo')
      onUpdate()
    } catch(e) {
      alert(e.message)
    }
  }

  function handleUnlockSuccess() {
    setShowSupervisor(false)
    onUpdate()
  }

  const subtotal = os.itens?.reduce((acc, it) => acc + (it.quantidade * it.valorUnit), 0) || 0
  const total = subtotal - (os.desconto || 0)

  return (
    <div className="p-8 max-w-[1200px] mx-auto">
      {showSupervisor && (
        <SupervisorModal osId={os.id} onClose={() => setShowSupervisor(false)} onSuccess={handleUnlockSuccess} />
      )}

      <button onClick={onBack} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors">
        <ArrowLeft size={16} /> Voltar para lista
      </button>

      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-3xl font-bold text-slate-900">OS #{os.id}</h2>
            <span className={cn(
              "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
              os.situacao === 'Aberta' ? 'bg-blue-100 text-blue-700' :
              os.situacao === 'Finalizada' ? 'bg-emerald-100 text-emerald-700' :
              'bg-red-100 text-red-700'
            )}>
              {os.situacao}
            </span>
            {os.bloqueada && (
              <span className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-100 text-amber-700 border border-amber-200">
                <ShieldAlert size={12} /> Bloqueada
              </span>
            )}
          </div>
          <div className="text-slate-500 flex items-center gap-4 text-sm font-medium">
            <span className="flex items-center gap-1"><Calendar size={14} /> {new Date(os.dataOs).toLocaleString('pt-BR')}</span>
            <span className="flex items-center gap-1"><User size={14} /> {os.funcionario?.nome || os.matricula}</span>
          </div>
        </div>

        <div className="flex gap-2">
          {/* Botões de Impressão */}
          <button onClick={() => window.open(`/os/${os.id}/imprimir?tipo=interna`, '_blank')} className="flex items-center gap-2 px-3 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 font-semibold transition-all" title="Imprimir Guia de Oficina">
            <FileText size={16} /> Guia Interna
          </button>
          <button onClick={() => window.open(`/os/${os.id}/imprimir?tipo=cliente`, '_blank')} className="flex items-center gap-2 px-3 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 font-semibold transition-all" title="Imprimir Via do Cliente">
            <FileText size={16} /> Via Cliente
          </button>

          {os.situacao === 'Aberta' && (
            <div className="flex bg-slate-100 rounded-lg p-1 ml-2">
              {os.statusFluxo === 'ABERTA' && (
                <button onClick={() => handleAvançarFluxo('EM_SEPARACAO')} className="flex items-center gap-2 px-4 py-1.5 bg-indigo-600 text-white rounded hover:bg-indigo-700 font-semibold shadow-sm transition-all text-sm">
                  Enviar p/ Separação
                </button>
              )}
              {os.statusFluxo === 'EM_SEPARACAO' && (
                <button onClick={() => handleAvançarFluxo('AGUARDANDO_CONFERENCIA')} className="flex items-center gap-2 px-4 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 font-semibold shadow-sm transition-all text-sm">
                  Separado (Conferir)
                </button>
              )}
              {os.statusFluxo === 'AGUARDANDO_CONFERENCIA' && (
                <button onClick={() => handleAvançarFluxo('EM_EXECUCAO')} className="flex items-center gap-2 px-4 py-1.5 bg-amber-500 text-white rounded hover:bg-amber-600 font-semibold shadow-sm transition-all text-sm">
                  Liberar p/ Mecânico
                </button>
              )}
              {os.statusFluxo === 'EM_EXECUCAO' && (
                <button onClick={() => handleAvançarFluxo('FINALIZADA')} className="flex items-center gap-2 px-4 py-1.5 bg-emerald-600 text-white rounded hover:bg-emerald-700 font-semibold shadow-sm transition-all text-sm">
                  <CheckCircle size={16} /> Finalizar OS
                </button>
              )}
              
              <button onClick={() => handleSituacao('Cancelada')} className="flex items-center gap-2 px-3 py-1.5 ml-2 text-red-600 hover:bg-red-50 rounded font-semibold transition-all text-sm">
                Cancelar
              </button>
            </div>
          )}

          {os.situacao === 'Finalizada' && os.bloqueada && !isUser && (
            <button onClick={() => setShowSupervisor(true)} className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 font-semibold shadow-sm transition-all ml-2">
              <ShieldAlert size={18} /> Desbloquear
            </button>
          )}

          {(!os.bloqueada && !isUser) && (
             <button onClick={onDelete} className="flex items-center gap-2 px-4 py-2 text-slate-500 hover:bg-red-50 hover:text-red-600 rounded-lg font-semibold transition-all">
               <Trash2 size={18} /> Excluir
             </button>
          )}
        </div>
      </div>

      {/* Visualização da Régua de Fluxo */}
      {os.situacao === 'Aberta' && (
        <div className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-200 mb-6 text-xs font-bold uppercase tracking-wider text-slate-400">
          <div className={cn("flex-1 text-center pb-2 border-b-2", os.statusFluxo === 'ABERTA' ? "border-indigo-500 text-indigo-700" : "border-slate-300 text-slate-300")}>1. Aberta</div>
          <div className={cn("flex-1 text-center pb-2 border-b-2", os.statusFluxo === 'EM_SEPARACAO' ? "border-blue-500 text-blue-700" : "border-slate-300 text-slate-300")}>2. Separação</div>
          <div className={cn("flex-1 text-center pb-2 border-b-2", os.statusFluxo === 'AGUARDANDO_CONFERENCIA' ? "border-amber-500 text-amber-700" : "border-slate-300 text-slate-300")}>3. Conferência</div>
          <div className={cn("flex-1 text-center pb-2 border-b-2", os.statusFluxo === 'EM_EXECUCAO' ? "border-orange-500 text-orange-700" : "border-slate-300 text-slate-300")}>4. Execução</div>
          <div className={cn("flex-1 text-center pb-2 border-b-2", os.statusFluxo === 'FINALIZADA' ? "border-emerald-500 text-emerald-700" : "border-slate-300 text-slate-300")}>5. Finalizada</div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Veículo & KM */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col gap-4">
            <div className="flex justify-between items-start">
               <div>
                  <h3 className="font-bold text-slate-800 text-lg">{os.veiculo?.cliente?.nome}</h3>
                  <div className="text-slate-500">{os.veiculo?.modelo} {os.veiculo?.motor} ({os.veiculo?.ano})</div>
               </div>
               <div className="text-right">
                  <div className="font-mono font-bold text-2xl text-orange-600">{os.veiculo?.placa}</div>
                  <div className="text-sm font-semibold text-slate-400">Tabela: {os.tabelaPreco}</div>
               </div>
            </div>
            <div className="grid grid-cols-3 gap-4 border-t border-slate-100 pt-4">
               <div>
                 <div className="text-xs text-slate-500 font-semibold">KM Atual</div>
                 <div className="font-mono font-bold text-lg text-slate-800">{os.kmAtual ? `${os.kmAtual.toLocaleString('pt-BR')} km` : '—'}</div>
               </div>
               <div>
                 <div className="text-xs text-slate-500 font-semibold">Tipo KM</div>
                 <div className="font-bold text-slate-800">{os.tipoKm || 'NORMAL'}</div>
               </div>
               <div>
                 <div className="text-xs text-slate-500 font-semibold">Próxima Troca</div>
                 <div className="font-mono font-bold text-lg text-emerald-600">{os.kmProximo ? `${os.kmProximo.toLocaleString('pt-BR')} km` : '—'}</div>
               </div>
            </div>
          </div>

          {/* Produtos e Serviços */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
             <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><FileText size={18} /> Produtos e Serviços Realizados</h3>
             <table className="w-full text-sm">
                <thead><tr className="text-xs text-slate-500 border-b border-slate-200"><th className="text-left pb-2">Produto</th><th className="text-center pb-2 w-20">Qtd</th><th className="text-right pb-2 w-28">V. Unit</th><th className="text-right pb-2 w-32">Total</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {os.itens?.map((it, i) => (
                    <tr key={i}>
                      <td className="py-3 font-medium text-slate-700">{it.produto?.descricao}</td>
                      <td className="py-3 text-center font-mono">{it.quantidade}</td>
                      <td className="py-3 text-right font-mono text-slate-500">R$ {it.valorUnit?.toFixed(2)}</td>
                      <td className="py-3 text-right font-mono font-bold text-slate-800">R$ {(it.quantidade * it.valorUnit).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
             </table>
             <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col items-end gap-1">
               <div className="text-sm text-slate-500">Subtotal: R$ {subtotal.toFixed(2)}</div>
               {os.desconto > 0 && <div className="text-sm text-red-500">Desconto: - R$ {os.desconto.toFixed(2)}</div>}
               <div className="text-xl font-bold text-orange-600 mt-1">Total: R$ {total.toFixed(2)}</div>
             </div>
          </div>
          
          {/* Ocorrencias */}
          {os.ocorrencias?.length > 0 || os.statusFluxo === 'EM_EXECUCAO' ? (
             <OcorrenciasGrid 
                ocorrencias={ocorrencias} 
                onChange={setOcorrencias} 
                disabled={os.statusFluxo !== 'EM_EXECUCAO'} 
             />
          ) : null}

        </div>

        <div className="space-y-6">
           {/* Checklist */}
           <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><CheckCircle size={18} /> Checklist</h3>
              {checklist?.length > 0 ? (
                 <ChecklistGrid 
                    checklist={checklist} 
                    onChange={setChecklist} 
                    readonlySol={true} 
                    readonlyReal={os.statusFluxo !== 'EM_EXECUCAO'} 
                 />
              ) : (
                 <div className="text-sm text-slate-500 text-center py-4">Sem checklist.</div>
              )}
           </div>

           <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-800 border-b border-slate-100 pb-2">Informações Adicionais</h3>
              <div><span className="text-xs text-slate-500 block">Forma de Pagamento</span><span className="font-semibold text-slate-800">{os.formaPagamento || '—'}</span></div>
              <div><span className="text-xs text-slate-500 block">Luz do Óleo</span><span className="font-semibold text-slate-800">{os.luzOleo || '—'}</span></div>
              <div><span className="text-xs text-slate-500 block">Óleo Recomendado</span><span className="font-semibold text-slate-800">{os.oleoRecomendado === true ? 'Sim' : os.oleoRecomendado === false ? 'Não' : '—'}</span></div>
              {os.observacoes && <div><span className="text-xs text-slate-500 block">Observações</span><p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100 mt-1">{os.observacoes}</p></div>}
           </div>
        </div>
      </div>
    </div>
  )
}
