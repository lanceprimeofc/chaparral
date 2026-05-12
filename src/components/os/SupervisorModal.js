'use client'
import { useState } from 'react'
import { ShieldAlert, Loader2, X } from 'lucide-react'
import { motion } from 'framer-motion'

/**
 * SupervisorModal — Popup de autenticação para desbloquear OS finalizada
 * @param {{ osId: number, onSuccess: Function, onClose: Function }} props
 */
export default function SupervisorModal({ osId, onSuccess, onClose }) {
  const [login, setLogin] = useState('')
  const [senha, setSenha] = useState('')
  const [motivo, setMotivo] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch(`/api/os/${osId}/desbloquear`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login, senha, motivo }),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Erro ao desbloquear')
        return
      }

      onSuccess(data)
    } catch {
      setError('Erro de conexão')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 rounded-xl text-amber-600">
              <ShieldAlert size={22} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Autorização de Supervisor</h3>
              <p className="text-xs text-slate-500">OS #{osId} está bloqueada</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-1 block">Login do Supervisor</label>
            <input type="text" value={login} onChange={e => setLogin(e.target.value)} required
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 focus:outline-none" />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-1 block">Senha</label>
            <input type="password" value={senha} onChange={e => setSenha(e.target.value)} required
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 focus:outline-none" />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-1 block">Motivo (opcional)</label>
            <input type="text" value={motivo} onChange={e => setMotivo(e.target.value)} placeholder="Ex: Correção de item..."
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 focus:outline-none" />
          </div>

          {error && <div className="text-sm text-red-600 font-medium bg-red-50 px-3 py-2 rounded-lg">{error}</div>}

          <button type="submit" disabled={loading}
            className="w-full py-2.5 bg-orange-600 text-white font-bold rounded-lg hover:bg-orange-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
            {loading ? <Loader2 size={16} className="animate-spin" /> : <ShieldAlert size={16} />}
            {loading ? 'Verificando...' : 'Desbloquear OS'}
          </button>
        </form>
      </motion.div>
    </div>
  )
}
