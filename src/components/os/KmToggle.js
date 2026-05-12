'use client'
import { cn } from '@/lib/utils'
import { Gauge } from 'lucide-react'

/**
 * KmToggle — Toggle Normal/Severo com cálculo automático de KM Próxima
 * @param {{ tipoKm: string, onToggle: Function, kmAtual: string, kmProxima: string, spec: object|null, disabled?: boolean }} props
 */
export default function KmToggle({ tipoKm, onToggle, kmAtual, kmProxima, spec, disabled }) {
  const kmN = spec?.kmNormal || 10000
  const kmS = spec?.kmSevero || 5000

  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
        <button
          type="button"
          onClick={() => onToggle('NORMAL')}
          disabled={disabled}
          className={cn(
            'px-4 py-2 rounded-md text-sm font-bold transition-all',
            tipoKm === 'NORMAL'
              ? 'bg-emerald-500 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          )}
        >
          Normal
        </button>
        <button
          type="button"
          onClick={() => onToggle('SEVERO')}
          disabled={disabled}
          className={cn(
            'px-4 py-2 rounded-md text-sm font-bold transition-all',
            tipoKm === 'SEVERO'
              ? 'bg-red-500 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          )}
        >
          Severo
        </button>
      </div>
      <div className="text-xs text-slate-500 flex items-center gap-1">
        <Gauge size={12} />
        <span>Intervalo: <b className="text-slate-700">{(tipoKm === 'SEVERO' ? kmS : kmN).toLocaleString('pt-BR')} km</b></span>
        {kmProxima && (
          <span className="ml-2">→ Próxima: <b className="text-emerald-600">{parseInt(kmProxima).toLocaleString('pt-BR')} km</b></span>
        )}
      </div>
    </div>
  )
}
