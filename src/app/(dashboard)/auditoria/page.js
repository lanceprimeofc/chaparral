'use client'
import { useState, useEffect } from 'react'
import { Search, ShieldAlert, Clock, Database, User } from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

export default function AuditoriaPage() {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState('');
  const [entidade, setEntidade] = useState('');

  useEffect(() => {
    fetch(`/api/auditoria?q=${search}&entidade=${entidade}`)
      .then(res => res.json())
      .then(setLogs)
      .catch(console.error);
  }, [search, entidade]);

  return (
    <div className="p-8 max-w-[1400px] mx-auto pb-24">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h2 className="flex items-center gap-3 text-3xl font-bold tracking-tight text-slate-900">
          <div className="p-2.5 bg-red-500/10 rounded-xl text-red-600"><ShieldAlert size={28} /></div> 
          Trilha de Auditoria
        </h2>
        <p className="text-slate-500 mt-2 ml-14">Acompanhe todas as alterações sensíveis e deleções efetuadas no sistema em tempo real.</p>
      </motion.div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-4 bg-slate-50/50">
          <div className="relative flex-1 max-w-lg">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              placeholder="Buscar por ID, Entidade ou Ação..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all shadow-sm font-medium"
            />
          </div>
          <select value={entidade} onChange={e => setEntidade(e.target.value)} className="w-48 px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all font-medium">
            <option value="">Todas as Entidades</option>
            <option value="Produto">Produtos</option>
            <option value="OrdemServico">Ordens de Serviço</option>
            <option value="Cliente">Clientes</option>
            <option value="Usuario">Usuários</option>
          </select>
        </div>

        <div className="overflow-x-auto min-h-[500px]">
          <table className="w-full text-sm text-left relative">
            <thead className="bg-slate-50/80 sticky top-0 border-b border-slate-200 text-xs uppercase font-semibold text-slate-500 shadow-sm z-10 transition-colors">
              <tr>
                <th className="px-6 py-4">Data / Hora</th>
                <th className="px-6 py-4">Ação / Entidade</th>
                <th className="px-6 py-4">ID do Objeto</th>
                <th className="px-6 py-4">Usuário</th>
                <th className="px-6 py-4">Diff (campos sensíveis)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center justify-center text-slate-400">
                      <Database size={48} className="mb-4 opacity-50" />
                      <p className="text-base font-medium">Nenhum evento registrado</p>
                    </div>
                  </td>
                </tr>
              ) : (
                logs.map(log => (
                  <tr key={log.id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="px-6 py-4 font-mono text-slate-600 flex items-center gap-2">
                       <Clock size={16} />
                       {new Date(log.timestamp).toLocaleString('pt-BR')}
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider rounded-md border mr-2",
                        log.acao === 'CREATE' ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                        log.acao === 'UPDATE' ? "bg-blue-50 text-blue-700 border-blue-200" :
                        "bg-red-50 text-red-700 border-red-200"
                      )}>{log.acao}</span>
                      <span className="font-semibold text-slate-900">{log.entidade}</span>
                    </td>
                    <td className="px-6 py-4 font-mono font-bold text-slate-900">#{log.entidadeId}</td>
                    <td className="px-6 py-4 font-medium text-slate-700">
                      <span className="flex items-center gap-2">
                        <User size={16} className="text-slate-400 shrink-0" />
                        {log.usuarioId ? `ID ${log.usuarioId}` : 'Sistema / Automático'}
                      </span>
                    </td>
                    <td className="px-6 py-4 max-w-[280px]">
                      {log.diff ? (
                        <pre className="text-[10px] leading-snug font-mono text-slate-600 whitespace-pre-wrap break-all max-h-24 overflow-y-auto bg-slate-50 rounded-lg p-2 border border-slate-100">
                          {JSON.stringify(log.diff, null, 0).slice(0, 400)}
                          {JSON.stringify(log.diff).length > 400 ? '…' : ''}
                        </pre>
                      ) : (
                        <span className="text-slate-400 text-xs">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
