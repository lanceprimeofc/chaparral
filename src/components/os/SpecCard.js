'use client'
import { motion } from 'framer-motion'
import { Droplets, Filter, Gauge, Wrench, Info } from 'lucide-react'

/**
 * SpecCard — Exibe as especificações do veículo auto-preenchidas
 * @param {{ spec: object|null, confianca?: string }} props
 */
export default function SpecCard({ spec, confianca }) {
  if (!spec) return null

  const items = [
    { icon: Droplets, label: 'Óleo Recomendado', value: `${spec.saeSpec || spec.viscosidade || '—'} ${spec.tipoOleo || ''}`.trim(), color: 'text-blue-600 bg-blue-50' },
    { icon: Gauge, label: 'API', value: spec.apiSpec || '—', color: 'text-purple-600 bg-purple-50' },
    { icon: Droplets, label: 'Capacidade Carter', value: spec.litrosCarter ? `${spec.litrosCarter} L` : '—', color: 'text-cyan-600 bg-cyan-50' },
    { icon: Filter, label: 'Filtro Óleo', value: spec.filtroOleoRef || '—', color: 'text-orange-600 bg-orange-50' },
    { icon: Filter, label: 'Filtro Ar', value: spec.filtroArRef || '—', color: 'text-green-600 bg-green-50' },
    { icon: Filter, label: 'Filtro Combustível', value: spec.filtroCombRef || '—', color: 'text-amber-600 bg-amber-50' },
    { icon: Filter, label: 'Filtro AC', value: spec.filtroArCondRef || '—', color: 'text-sky-600 bg-sky-50' },
    { icon: Wrench, label: 'Fluido Freio', value: spec.fluidoFreio || '—', color: 'text-red-600 bg-red-50' },
  ].filter(i => i.value !== '—')

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-200 p-4"
    >
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-bold text-blue-800 flex items-center gap-2">
          <Info size={14} /> Especificações Técnicas (Auto-preenchido)
        </h4>
        {confianca && (
          <span className="text-[10px] font-bold bg-blue-200 text-blue-800 px-2 py-0.5 rounded-full">
            Confiança: {confianca}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <div key={item.label} className="bg-white rounded-lg px-3 py-2 border border-slate-100">
              <div className="flex items-center gap-1.5 mb-1">
                <div className={`p-1 rounded ${item.color}`}><Icon size={10} /></div>
                <span className="text-[10px] font-semibold text-slate-500 uppercase">{item.label}</span>
              </div>
              <div className="text-sm font-bold text-slate-800 truncate">{item.value}</div>
            </div>
          )
        })}
      </div>
    </motion.div>
  )
}
