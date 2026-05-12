'use client'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

const STATUS_CONFIG = {
  sol: {
    ND: { label: 'ND', color: 'bg-slate-200 text-slate-600', active: 'bg-slate-500 text-white' },
    TR: { label: 'TR', color: 'bg-orange-100 text-orange-600', active: 'bg-orange-500 text-white' },
    IN: { label: 'IN', color: 'bg-blue-100 text-blue-600', active: 'bg-blue-500 text-white' },
  },
  real: {
    ND: { label: 'ND', color: 'bg-slate-200 text-slate-600', active: 'bg-slate-500 text-white' },
    TR: { label: 'TR', color: 'bg-emerald-100 text-emerald-600', active: 'bg-emerald-500 text-white' },
    OK: { label: 'OK', color: 'bg-green-100 text-green-600', active: 'bg-green-500 text-white' },
  },
}

function StatusButton({ type, status, isActive, onClick, disabled }) {
  const cfg = STATUS_CONFIG[type][status]
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'w-9 h-7 rounded text-[10px] font-bold transition-all border',
        isActive ? `${cfg.active} border-transparent shadow-sm scale-105` : `${cfg.color} border-transparent hover:scale-105 opacity-60`,
        disabled && 'opacity-30 cursor-not-allowed'
      )}
    >
      {cfg.label}
    </button>
  )
}

/**
 * ChecklistGrid — Digitalização fiel do checklist da OS física
 * @param {{ checklist: Array, onChange: Function, disabled?: boolean, readonlySol?: boolean, readonlyReal?: boolean }} props
 */
export default function ChecklistGrid({ checklist, onChange, disabled = false, readonlySol = false, readonlyReal = false }) {
  function handleSolChange(idx, field) {
    const updated = [...checklist]
    const item = { ...updated[idx] }
    // Radio behavior: only one of ND/TR/IN can be active
    item.solicitadoND = field === 'solicitadoND'
    item.solicitadoTR = field === 'solicitadoTR'
    item.solicitadoIN = field === 'solicitadoIN'
    updated[idx] = item
    onChange(updated)
  }

  function handleRealChange(idx, field) {
    const updated = [...checklist]
    const item = { ...updated[idx] }
    // Radio behavior: only one of ND/TR/OK can be active
    item.realizadoND = field === 'realizadoND'
    item.realizadoTR = field === 'realizadoTR'
    item.realizadoOK = field === 'realizadoOK'
    updated[idx] = item
    onChange(updated)
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      {/* Header */}
      <div className="grid grid-cols-[1fr_auto_auto] bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
        <div className="px-4 py-2.5">Serviço</div>
        <div className="px-4 py-2.5 text-center border-l border-slate-200" style={{ width: 130 }}>Solicitados</div>
        <div className="px-4 py-2.5 text-center border-l border-slate-200" style={{ width: 130 }}>Realizados</div>
      </div>

      {/* Items */}
      {checklist.map((item, idx) => (
        <motion.div
          key={item.itemNome}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: idx * 0.02 }}
          className={cn(
            'grid grid-cols-[1fr_auto_auto] border-b border-slate-100 last:border-b-0',
            idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/40',
            (item.realizadoTR) && 'bg-emerald-50/50'
          )}
        >
          <div className="px-4 py-2 flex items-center text-sm font-medium text-slate-700">
            {item.itemNome}
            {item.realizadoTR && (
              <span className="ml-2 text-[9px] font-bold bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-full">
                TROCA
              </span>
            )}
          </div>

          {/* Solicitados: ND | TR | IN */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 border-l border-slate-100" style={{ width: 130 }}>
            <StatusButton type="sol" status="ND" isActive={item.solicitadoND} onClick={() => handleSolChange(idx, 'solicitadoND')} disabled={disabled || readonlySol} />
            <StatusButton type="sol" status="TR" isActive={item.solicitadoTR} onClick={() => handleSolChange(idx, 'solicitadoTR')} disabled={disabled || readonlySol} />
            <StatusButton type="sol" status="IN" isActive={item.solicitadoIN} onClick={() => handleSolChange(idx, 'solicitadoIN')} disabled={disabled || readonlySol} />
          </div>

          {/* Realizados: ND | TR | OK */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 border-l border-slate-100" style={{ width: 130 }}>
            <StatusButton type="real" status="ND" isActive={item.realizadoND} onClick={() => handleRealChange(idx, 'realizadoND')} disabled={disabled || readonlyReal} />
            <StatusButton type="real" status="TR" isActive={item.realizadoTR} onClick={() => handleRealChange(idx, 'realizadoTR')} disabled={disabled || readonlyReal} />
            <StatusButton type="real" status="OK" isActive={item.realizadoOK} onClick={() => handleRealChange(idx, 'realizadoOK')} disabled={disabled || readonlyReal} />
          </div>
        </motion.div>
      ))}
    </div>
  )
}
