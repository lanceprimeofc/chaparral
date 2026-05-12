'use client'
import { useState } from 'react'
import { AlertTriangle, ChevronDown } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

/**
 * OcorrenciasGrid — Verso da OS: checkboxes de ocorrências com campo de detalhamento
 * @param {{ ocorrencias: Array, onChange: Function, disabled?: boolean }} props
 */
export default function OcorrenciasGrid({ ocorrencias, onChange, disabled = false }) {
  const [expandedIdx, setExpandedIdx] = useState(null)

  function toggleMarcado(idx) {
    const updated = [...ocorrencias]
    updated[idx] = { ...updated[idx], marcado: !updated[idx].marcado }
    if (!updated[idx].marcado) updated[idx].observacao = ''
    onChange(updated)
  }

  function updateObs(idx, value) {
    const updated = [...ocorrencias]
    updated[idx] = { ...updated[idx], observacao: value }
    onChange(updated)
  }

  const marcadas = ocorrencias.filter(o => o.marcado).length

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-amber-50 border-b border-amber-200">
        <div className="flex items-center gap-2 text-amber-700">
          <AlertTriangle size={16} />
          <span className="text-sm font-bold">Ocorrências de Verificação</span>
        </div>
        {marcadas > 0 && (
          <span className="text-xs font-bold bg-amber-200 text-amber-800 px-2 py-0.5 rounded-full">
            {marcadas} ocorrência{marcadas !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2">
        {ocorrencias.map((oc, idx) => (
          <div key={oc.descricao} className={cn('border-b border-r border-slate-100', idx % 2 === 0 && 'sm:border-r')}>
            <div
              className={cn(
                'flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-colors',
                oc.marcado ? 'bg-amber-50' : 'hover:bg-slate-50'
              )}
              onClick={() => !disabled && toggleMarcado(idx)}
            >
              <div className={cn(
                'w-5 h-5 rounded border-2 flex items-center justify-center transition-all shrink-0',
                oc.marcado ? 'bg-amber-500 border-amber-600 text-white' : 'bg-white border-slate-300'
              )}>
                {oc.marcado && <span className="text-xs font-bold">✓</span>}
              </div>
              <span className={cn('text-sm flex-1', oc.marcado ? 'font-semibold text-amber-800' : 'text-slate-600')}>
                {oc.descricao}
              </span>
              {oc.marcado && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setExpandedIdx(expandedIdx === idx ? null : idx) }}
                  className="p-1 text-amber-500 hover:text-amber-700 transition-colors"
                  title="Detalhar ocorrência"
                >
                  <ChevronDown size={14} className={cn('transition-transform', expandedIdx === idx && 'rotate-180')} />
                </button>
              )}
            </div>

            <AnimatePresence>
              {oc.marcado && expandedIdx === idx && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-3">
                    <textarea
                      value={oc.observacao || ''}
                      onChange={(e) => updateObs(idx, e.target.value)}
                      disabled={disabled}
                      placeholder="Detalhes da ocorrência (impresso no relatório)..."
                      className="w-full px-3 py-2 text-sm border border-amber-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 resize-none"
                      rows={2}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  )
}
