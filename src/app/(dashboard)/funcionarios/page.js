'use client'
import { useState, useEffect, useCallback } from 'react'
import { Search, Plus, Edit2, Trash2, HardHat, FileText, X, Check, Save } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

export default function FuncionariosPage() {
  const [funcionarios, setFuncionarios] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const [nome, setNome] = useState('');
  const [matricula, setMatricula] = useState('');
  const [cpf, setCpf] = useState('');
  const [cargo, setCargo] = useState('Mecânico');
  const [status, setStatus] = useState('Ativo');

  const fetchFuncionarios = useCallback(async () => {
    const res = await fetch(`/api/funcionarios?q=${search}`);
    if(res.ok) setFuncionarios(await res.json());
  }, [search]);

  useEffect(() => { fetchFuncionarios() }, [fetchFuncionarios]);

  function openNew() {
    setEditing(null);
    setNome(''); setMatricula(''); setCpf(''); setCargo('Mecânico'); setStatus('Ativo');
    setShowModal(true);
  }

  function openEdit(f) {
    setEditing(f.matricula);
    setNome(f.nome); setMatricula(f.matricula); setCpf(f.cpf || ''); setCargo(f.cargo || 'Mecânico'); setStatus(f.status || 'Ativo');
    setShowModal(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    const data = { 
      nome: nome.trim(), 
      matricula: matricula.trim(), 
      cpf: cpf.trim(),
      cargo: cargo.trim(), 
      status 
    };
    
    const res = await fetch(editing ? `/api/funcionarios?id=${editing}` : '/api/funcionarios', {
      method: editing ? 'PUT' : 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(data)
    });

    if (res.ok) {
      setShowModal(false);
      fetchFuncionarios();
    } else {
      let errorMsg = 'Erro ao salvar funcionário';
      try {
        const err = await res.json();
        errorMsg = err.error || errorMsg;
      } catch (e) {
        // Se falhar o parse do JSON (ex: resposta vazia), tenta texto puro
        const text = await res.text().catch(() => '');
        if (text) errorMsg = text.slice(0, 100);
      }
      alert(errorMsg);
    }
  }

  async function handleDelete(id) {
    if(confirm('Tem certeza? Isso pode afetar o histórico de Ordens de Serviço.')) {
      await fetch(`/api/funcionarios?id=${id}`, { method: 'DELETE' });
      fetchFuncionarios();
    }
  }

  return (
    <div className="p-8 max-w-[1600px] mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h2 className="flex items-center gap-3 text-3xl font-bold tracking-tight text-slate-900">
          <div className="p-2.5 bg-blue-600/10 rounded-xl text-blue-600"><HardHat size={28} /></div> 
          Equipe / Mecânicos
        </h2>
        <p className="text-slate-500 mt-2 ml-14">Gerencie os profissionais que executam os serviços na oficina</p>
      </motion.div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-4 bg-slate-50/50">
          <div className="relative flex-1 max-w-md">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              placeholder="Buscar por nome ou matrícula..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm"
            />
          </div>
          <button onClick={openNew} className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-xl shadow-sm hover:bg-blue-700 transition-colors">
            <Plus size={18} /> Novo Integrante
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-white border-b border-slate-100 text-xs uppercase font-semibold text-slate-500">
              <tr>
                <th className="px-6 py-4">Matrícula</th>
                <th className="px-6 py-4">Nome Profissional</th>
                <th className="px-6 py-4">Cargo / Função</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {funcionarios.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center text-slate-400">
                      <FileText size={48} className="mb-4 opacity-50" />
                      <p className="text-base font-medium">Nenhum integrante encontrado</p>
                    </div>
                  </td>
                </tr>
              ) : (
                funcionarios.map((f) => (
                  <tr key={f.matricula} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="px-6 py-4 font-mono font-bold text-blue-600">{f.matricula}</td>
                    <td className="px-6 py-4 font-semibold text-slate-900">{f.nome}</td>
                    <td className="px-6 py-4 text-slate-600">{f.cargo || '—'}</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider",
                        f.status === 'Ativo' ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
                      )}>
                        {f.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openEdit(f)} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors" title="Editar">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => handleDelete(f.matricula)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors" title="Excluir">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
            >
              <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50/50">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  {editing ? <Edit2 size={20} className="text-blue-600" /> : <Plus size={20} className="text-blue-600" />} 
                  {editing ? 'Editar Integrante' : 'Novo Integrante na Equipe'}
                </h3>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-md hover:bg-slate-100 transiton-colors">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleSave} className="p-6">
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700 text-[11px] uppercase tracking-wider">Matrícula (ID Único) <span className="text-red-500">*</span></label>
                    <input 
                      required 
                      disabled={!!editing}
                      value={matricula} 
                      onChange={e => setMatricula(e.target.value)} 
                      placeholder="Ex: 050-1"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-mono font-bold disabled:opacity-50" 
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700 text-[11px] uppercase tracking-wider">Nome do Profissional <span className="text-red-500">*</span></label>
                    <input required value={nome} onChange={e => setNome(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" />
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700 text-[11px] uppercase tracking-wider">CPF (Obrigatório) <span className="text-red-500">*</span></label>
                    <input required value={cpf} onChange={e => setCpf(e.target.value)} placeholder="000.000.000-00" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-slate-700 text-[11px] uppercase tracking-wider">Cargo / Função</label>
                      <input value={cargo} onChange={e => setCargo(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-slate-700 text-[11px] uppercase tracking-wider">Status</label>
                      <select value={status} onChange={e => setStatus(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all">
                        <option value="Ativo">Ativo</option>
                        <option value="Inativo">Inativo</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-6 mt-6 border-t border-slate-100">
                  <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                    Cancelar
                  </button>
                  <button type="submit" className="inline-flex items-center gap-2 px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-sm transition-colors">
                    <Save size={18} /> {editing ? 'Salvar Alterações' : 'Cadastrar na Equipe'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
