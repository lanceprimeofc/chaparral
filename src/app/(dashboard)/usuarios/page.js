'use client'
import { useState, useEffect, useCallback } from 'react'
import { Settings, Plus, Edit2, Trash2, X, Users, ShieldAlert } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const [nome, setNome] = useState('');
  const [login, setLogin] = useState('');
  const [senha, setSenha] = useState('');
  const [perfil, setPerfil] = useState('user');
  const [matricula, setMatricula] = useState('');

  const fetchUsuarios = useCallback(async () => {
    const res = await fetch('/api/usuarios');
    if(res.ok) setUsuarios(await res.json());
  }, []);

  useEffect(() => { fetchUsuarios(); }, [fetchUsuarios]);

  function openNew() {
    setEditing(null);
    setNome(''); setLogin(''); setSenha(''); setPerfil('user'); setMatricula('');
    setShowModal(true);
  }

  function openEdit(u) {
    setEditing(u.id);
    setNome(u.nome); setLogin(u.login); setSenha(''); setPerfil(u.perfil); setMatricula(u.matricula || '');
    setShowModal(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    const data = { nome, login, perfil, matricula };
    if(senha) data.senha = senha;

    await fetch(editing ? `/api/usuarios?id=${editing}` : '/api/usuarios', {
      method: editing ? 'PUT' : 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(data)
    });
    
    setShowModal(false);
    fetchUsuarios();
  }

  async function handleDelete(id) {
    if(confirm('Tem certeza em excluir este usuário? O login dele será revogado imediamente.')) {
      await fetch(`/api/usuarios?id=${id}`, { method: 'DELETE' });
      fetchUsuarios();
    }
  }

  const roleStyles = {
    admin: "bg-red-100 text-red-700",
    gerente: "bg-purple-100 text-purple-700",
    user: "bg-blue-100 text-blue-700"
  };

  return (
    <div className="p-8 max-w-[1200px] mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h2 className="flex items-center gap-3 text-3xl font-bold tracking-tight text-slate-900">
          <div className="p-2.5 bg-slate-900/10 rounded-xl text-slate-700"><Settings size={28} /></div> 
          Usuários
        </h2>
        <p className="text-slate-500 mt-2 ml-14">Painel administrativo de contas de acesso</p>
      </motion.div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-100 flex items-center justify-end bg-slate-50/50">
          <button onClick={openNew} className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-800 text-white text-sm font-medium rounded-xl shadow-sm hover:bg-slate-900 transition-colors">
            <Plus size={18} /> Cadastrar Permissão
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-white border-b border-slate-100 text-xs uppercase font-semibold text-slate-500">
              <tr>
                <th className="px-6 py-4">Usuário</th>
                <th className="px-6 py-4">Login</th>
                <th className="px-6 py-4">Nível de Acesso</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {usuarios.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center text-slate-400">
                      <ShieldAlert size={48} className="mb-4 opacity-50" />
                      <p className="text-base font-medium">Nenhum administrador encontrado</p>
                    </div>
                  </td>
                </tr>
              ) : (usuarios.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="px-6 py-4 font-semibold text-slate-900 group-hover:text-slate-700 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center font-bold text-xs text-slate-600">
                        {u.nome.charAt(0)}
                      </div>
                      {u.nome}
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono font-medium text-slate-500">{u.login}</td>
                  <td className="px-6 py-4">
                    <span className={cn("px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider", roleStyles[u.perfil] || 'bg-slate-100 text-slate-700')}>
                      {u.perfil}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openEdit(u)} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors" title="Editar">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleDelete(u.id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors" title="Revogar">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              )))}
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
              className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
            >
              <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50/50">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <ShieldAlert size={20} className="text-slate-700" />
                  {editing ? 'Editar Acesso' : 'Prover Acesso'}
                </h3>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-md hover:bg-slate-100 transiton-colors">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleSave} className="p-6">
                <div className="space-y-4 mb-6">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Nome <span className="text-red-500">*</span></label>
                    <input required value={nome} onChange={e => setNome(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Login (ID) <span className="text-red-500">*</span></label>
                    <input required value={login} onChange={e => setLogin(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Senha {editing && <span className="text-slate-400 font-normal">(Deixe em branco para manter)</span>} {!editing && <span className="text-red-500">*</span>}</label>
                    <input required={!editing} type="password" value={senha} onChange={e => setSenha(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Nível de Permissão <span className="text-red-500">*</span></label>
                    <select required value={perfil} onChange={e => setPerfil(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all">
                      <option value="user">Usuário Base (Balcão/Mecânico)</option>
                      <option value="gerente">Gerente (Gestão de Produtos)</option>
                      <option value="admin">Administrador Geral</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Vincular Matrícula (Para Mecânicos)</label>
                    <input value={matricula} onChange={e => setMatricula(e.target.value)} placeholder="Ex: 249-2" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all" />
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                  <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                    Cancelar
                  </button>
                  <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-slate-800 rounded-lg hover:bg-slate-900 shadow-sm transition-colors">
                    {editing ? 'Salvar Restrições' : 'Criar Conta'}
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
