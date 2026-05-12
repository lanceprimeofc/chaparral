'use client'
import { useState, useEffect, useCallback } from 'react'
import { Search, Plus, Edit2, Trash2, Users, FileText, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

export default function ClientesPage() {
  const [clientes, setClientes] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const [nome, setNome] = useState('');
  const [cpf, setCpf] = useState('');
  const [telefone, setTelefone] = useState('');
  const [endereco, setEndereco] = useState('');
  const [email, setEmail] = useState('');
  const [telefoneWhatsapp, setTelefoneWhatsapp] = useState('');

  const fetchClientes = useCallback(async () => {
    const res = await fetch(`/api/clientes?q=${search}`);
    if(res.ok) setClientes(await res.json());
  }, [search]);

  useEffect(() => { fetchClientes() }, [fetchClientes]);

  function openNew() {
    setEditing(null);
    setNome(''); setCpf(''); setTelefone(''); setEndereco(''); setEmail(''); setTelefoneWhatsapp('');
    setShowModal(true);
  }

  function openEdit(c) {
    setEditing(c.id);
    setNome(c.nome); setCpf(c.cpfCnpj || c.cpf || ''); setTelefone(c.telefone || ''); 
    setEndereco(c.endereco || ''); setEmail(c.email || ''); setTelefoneWhatsapp(c.telefoneWhatsapp || '');
    setShowModal(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    const data = { nome, cpfCnpj: cpf, telefone, endereco, email, telefoneWhatsapp };
    const maxRetry = 3;
    let attempt = 0;
    while (attempt < maxRetry) {
      try {
        await fetch(editing ? `/api/clientes?id=${editing}` : '/api/clientes', {
          method: editing ? 'PUT' : 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(data)
        });
        break;
      } catch (err) {
        attempt++;
        if (attempt === maxRetry) {
          alert('Erro ao salvar. Banco ocupado. Tente novamente.');
          return;
        }
        await new Promise(r => setTimeout(r, 1000));
      }
    }
    setShowModal(false);
    fetchClientes();
  }

  async function handleDelete(id) {
    if(confirm('Tem certeza? Veículos associados podem ser afetados.')) {
      await fetch(`/api/clientes?id=${id}`, { method: 'DELETE' });
      fetchClientes();
    }
  }

  return (
    <div className="p-8 max-w-[1600px] mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h2 className="flex items-center gap-3 text-3xl font-bold tracking-tight text-slate-900">
          <div className="p-2.5 bg-primary/10 rounded-xl text-primary"><Users size={28} /></div> 
          Clientes
        </h2>
        <p className="text-slate-500 mt-2 ml-14">Gerencie o cadastro da clientela da sua oficina</p>
      </motion.div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-4 bg-slate-50/50">
          <div className="relative flex-1 max-w-md">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              placeholder="Buscar por nome, CPF/CNPJ ou telefone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm"
            />
          </div>
          <button onClick={openNew} className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white text-sm font-medium rounded-xl shadow-sm hover:bg-blue-700 transition-colors">
            <Plus size={18} /> Novo Cliente
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-white border-b border-slate-100 text-xs uppercase font-semibold text-slate-500">
              <tr>
                <th className="px-6 py-4">Nome</th>
                <th className="px-6 py-4">Telefone</th>
                <th className="px-6 py-4">Endereço</th>
                <th className="px-6 py-4">CPF / CNPJ</th>
                <th className="px-6 py-4 text-center">Veículos</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {clientes.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center text-slate-400">
                      <FileText size={48} className="mb-4 opacity-50" />
                      <p className="text-base font-medium">Nenhum cliente encontrado</p>
                    </div>
                  </td>
                </tr>
              ) : (
                clientes.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="px-6 py-4 font-semibold text-slate-900 group-hover:text-primary transition-colors">{c.nome}</td>
                    <td className="px-6 py-4 text-slate-600">{c.telefone || '—'}</td>
                    <td className="px-6 py-4 text-slate-600">{c.endereco || '—'}</td>
                    <td className="px-6 py-4 text-slate-500 font-mono text-xs">{c.cpfCnpj || c.cpf || '—'}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center justify-center px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-bold min-w-[28px]">
                        {c._count?.veiculos || 0}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openEdit(c)} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors" title="Editar">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => handleDelete(c.id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors" title="Excluir">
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
                  {editing ? <Edit2 size={20} className="text-primary" /> : <Plus size={20} className="text-primary" />} 
                  {editing ? 'Editar Cliente' : 'Novo Cliente'}
                </h3>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-md hover:bg-slate-100 transiton-colors">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleSave} className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                  <div className="md:col-span-2 space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Nome <span className="text-red-500">*</span></label>
                    <input required value={nome} onChange={e => setNome(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">CPF / CNPJ</label>
                    <input value={cpf} onChange={e => setCpf(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Telefone</label>
                    <input value={telefone} onChange={e => setTelefone(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">E-mail</label>
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">WhatsApp</label>
                    <input value={telefoneWhatsapp} onChange={e => setTelefoneWhatsapp(e.target.value)} placeholder="(88) 99999-9999" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all border-emerald-100" />
                  </div>
                  <div className="md:col-span-2 space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Endereço Completo</label>
                    <textarea value={endereco} onChange={e => setEndereco(e.target.value)} rows="2" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none" />
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                  <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                    Cancelar
                  </button>
                  <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-blue-700 shadow-sm transition-colors">
                    {editing ? 'Salvar Alterações' : 'Criar Cliente'}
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
