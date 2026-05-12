'use client'
import { useState, useEffect, useCallback } from 'react'
import { Search, Plus, Edit2, Trash2, Car, Box, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function VeiculosPage() {
  const [veiculos, setVeiculos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [search, setSearch] = useState('');
  
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const [clienteId, setClienteId] = useState('');
  const [placa, setPlaca] = useState('');
  const [modelo, setModelo] = useState('');
  const [motor, setMotor] = useState('');
  const [ano, setAno] = useState('');

  const fetchVeiculos = useCallback(async () => {
    const res = await fetch(`/api/veiculos?q=${search}`);
    if(res.ok) setVeiculos(await res.json());
  }, [search]);

  const fetchClientes = useCallback(async () => {
    const res = await fetch('/api/clientes');
    if(res.ok) setClientes(await res.json());
  }, []);

  useEffect(() => { fetchVeiculos(); fetchClientes(); }, [fetchVeiculos, fetchClientes]);

  function openNew() {
    setEditing(null);
    setClienteId(''); setPlaca(''); setModelo(''); setMotor(''); setAno('');
    setShowModal(true);
  }

  function openEdit(v) {
    setEditing(v.id);
    setClienteId(v.clienteId || ''); setPlaca(v.placa); setModelo(v.modelo || '');
    setMotor(v.motor || ''); setAno(v.ano?.toString() || '');
    setShowModal(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    const data = { clienteId: clienteId ? parseInt(clienteId) : null, placa, modelo, motor, ano: ano ? parseInt(ano) : null };
    
    // SQLite lock retry
    let maxRetry = 3;
    while(maxRetry > 0) {
      try {
        await fetch(editing ? `/api/veiculos?id=${editing}` : '/api/veiculos', {
          method: editing ? 'PUT' : 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(data)
        });
        break;
      } catch (err) {
        maxRetry--;
        await new Promise(r => setTimeout(r, 1000));
      }
    }
    
    setShowModal(false);
    fetchVeiculos();
  }

  async function handleDelete(id) {
    if(confirm('Tem certeza em excluir este veículo? OS abertas do veículo também podem ser excluídas.')) {
      await fetch(`/api/veiculos?id=${id}`, { method: 'DELETE' });
      fetchVeiculos();
    }
  }

  return (
    <div className="p-8 max-w-[1600px] mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h2 className="flex items-center gap-3 text-3xl font-bold tracking-tight text-slate-900">
          <div className="p-2.5 bg-blue-500/10 rounded-xl text-blue-600"><Car size={28} /></div> 
          Veículos
        </h2>
        <p className="text-slate-500 mt-2 ml-14">Gerencie a frota de veículos registrados</p>
      </motion.div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-4 bg-slate-50/50">
          <div className="relative flex-1 max-w-md">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              placeholder="Buscar por placa, modelo ou dono..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm"
            />
          </div>
          <button onClick={openNew} className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-xl shadow-sm hover:bg-blue-700 transition-colors">
            <Plus size={18} /> Novo Veículo
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-white border-b border-slate-100 text-xs uppercase font-semibold text-slate-500">
              <tr>
                <th className="px-6 py-4">Placa</th>
                <th className="px-6 py-4">Modelo</th>
                <th className="px-6 py-4">Motor / Ano</th>
                <th className="px-6 py-4">Proprietário</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {veiculos.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center text-slate-400">
                      <Box size={48} className="mb-4 opacity-50 text-blue-500" />
                      <p className="text-base font-medium">Nenhum veículo encontrado</p>
                    </div>
                  </td>
                </tr>
              ) : (veiculos.map((v) => (
                <tr key={v.id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="px-6 py-4 font-mono font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {v.placa}
                  </td>
                  <td className="px-6 py-4 text-slate-900 font-medium">{v.modelo || '—'}</td>
                  <td className="px-6 py-4 text-slate-500">
                    {v.motor ? <span className="mr-2 text-slate-700">{v.motor}</span> : null}
                    {v.ano && <span className="inline-flex px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-xs font-semibold">{v.ano}</span>}
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-medium text-slate-800">{v.cliente?.nome || '—'}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openEdit(v)} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors" title="Editar">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleDelete(v.id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors" title="Excluir">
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
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
            >
              <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50/50">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  {editing ? <Edit2 size={20} className="text-blue-600" /> : <Plus size={20} className="text-blue-600" />} 
                  {editing ? 'Editar Veículo' : 'Novo Veículo'}
                </h3>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-md hover:bg-slate-100 transiton-colors">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleSave} className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                  <div className="md:col-span-2 space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Proprietário (Cliente) <span className="text-red-500">*</span></label>
                    <select required value={clienteId} onChange={e => setClienteId(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all">
                      <option value="">Selecione um cliente...</option>
                      {clientes.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Placa <span className="text-red-500">*</span></label>
                    <input required value={placa} onChange={e => setPlaca(e.target.value.toUpperCase())} maxLength={8} placeholder="ABC-1234" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all uppercase font-mono" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Modelo</label>
                    <input value={modelo} onChange={e => setModelo(e.target.value)} placeholder="Ex: Onix 1.0" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Motor</label>
                    <input value={motor} onChange={e => setMotor(e.target.value)} placeholder="Ex: 1.0 12V 3CIL" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Ano</label>
                    <input type="number" min="1950" max="2050" value={ano} onChange={e => setAno(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" />
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                  <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                    Cancelar
                  </button>
                  <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-sm transition-colors">
                    {editing ? 'Salvar Alterações' : 'Registrar Veículo'}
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
