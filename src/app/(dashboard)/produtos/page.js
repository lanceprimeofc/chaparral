'use client'
import { useState, useEffect, useMemo } from 'react'
import { Search, Plus, Edit2, Trash2, Package, Check, X, ArrowUpDown, ChevronDown, ChevronUp, ChevronRight, ChevronLeft } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  useReactTable, 
  getCoreRowModel, 
  getPaginationRowModel,
  getSortedRowModel,
  flexRender 
} from '@tanstack/react-table'
import Fuse from 'fuse.js'

export default function ProdutosPage() {
  const [data, setData] = useState([]);
  const [globalFilter, setGlobalFilter] = useState('');
  
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const [codigo, setCodigo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [fornecedor, setFornecedor] = useState('');
  const [precoCusto, setPrecoCusto] = useState('');
  const [precoVarejo, setPrecoVarejo] = useState('');
  const [precoFrota, setPrecoFrota] = useState('');
  const [precoBalcao, setPrecoBalcao] = useState('');
  const [precoAtacado, setPrecoAtacado] = useState('');
  const [precoPromo, setPrecoPromo] = useState('');
  const [estoque, setEstoque] = useState('');
  const [estoqueMinimo, setEstoqueMinimo] = useState('');
  const [unidade, setUnidade] = useState('UN');

  const fetchProdutos = async () => {
    const res = await fetch('/api/produtos');
    if(res.ok) setData(await res.json());
  };

  useEffect(() => { fetchProdutos(); }, []);

  function openNew() {
    setEditing(null);
    setCodigo(''); setDescricao(''); setFornecedor(''); setPrecoCusto('');
    setPrecoVarejo(''); setPrecoFrota(''); setPrecoBalcao(''); setPrecoAtacado(''); setPrecoPromo('');
    setEstoque('0'); setEstoqueMinimo('5'); setUnidade('UN');
    setShowModal(true);
  }

  function openEdit(p) {
    setEditing(p.id);
    setCodigo(p.codigo || ''); setDescricao(p.descricao || ''); setFornecedor(p.fornecedor || '');
    setPrecoCusto(''); setPrecoVarejo(p.varejo ?? ''); setPrecoFrota(p.frota ?? '');
    setPrecoBalcao(p.balcao ?? ''); setPrecoAtacado(p.atacado ?? ''); setPrecoPromo(p.promo ?? '');
    setEstoque(p.estoque?.toString() ?? '0'); setEstoqueMinimo(p.estoqueMinimo?.toString() ?? '5'); setUnidade(p.unidade || 'UN');
    setShowModal(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    const payload = {
      codigo, descricao, fornecedor,
      precoCusto: parseFloat(precoCusto) || 0,
      precoVarejo: parseFloat(precoVarejo) || 0,
      precoFrota: parseFloat(precoFrota) || 0,
      precoBalcao: parseFloat(precoBalcao) || 0,
      precoAtacado: parseFloat(precoAtacado) || 0,
      precoPromo: parseFloat(precoPromo) || 0,
      estoque: parseInt(estoque) || 0,
      estoqueMinimo: parseInt(estoqueMinimo) || 5,
      unidade, categoria: 'Geral'
    };

    let maxRetry = 3;
    while(maxRetry > 0) {
      try {
        await fetch(editing ? `/api/produtos?id=${editing}` : '/api/produtos', {
          method: editing ? 'PUT' : 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(payload)
        });
        break;
      } catch (err) {
        maxRetry--;
        await new Promise(r => setTimeout(r, 1000));
      }
    }
    
    setShowModal(false);
    fetchProdutos();
  }

  async function handleDelete(id) {
    if(confirm('Excluir este produto?')) {
      await fetch(`/api/produtos?id=${id}`, { method: 'DELETE' });
      fetchProdutos();
    }
  }

  const columns = useMemo(() => [
    {
      accessorKey: 'codigo',
      header: 'Código/REF',
      cell: info => <span className="font-mono text-slate-500">{info.getValue() || '—'}</span>,
    },
    {
      accessorKey: 'descricao',
      header: ({ column }) => (
        <button onClick={() => column.toggleSorting(column.getIsSorted() === "asc")} className="flex items-center gap-1 hover:text-slate-900 transition-colors">
          Descrição do Produto <ArrowUpDown size={14} />
        </button>
      ),
      cell: info => <span className="font-semibold text-slate-900">{info.getValue()}</span>,
    },
    {
      accessorKey: 'fornecedor',
      header: 'Estoque / Marca',
      cell: info => (
        <div>
          <span className="text-slate-600 block">{info.row.original.fornecedor || '—'}</span>
          <span className={`text-xs font-bold ${info.row.original.estoque <= info.row.original.estoqueMinimo ? 'text-red-500' : 'text-emerald-500'}`}>Estoque: {info.row.original.estoque} {info.row.original.unidade}</span>
        </div>
      ),
    },
    {
      accessorKey: 'varejo',
      header: ({ column }) => (
        <div className="text-right flex items-center justify-end gap-1 hover:text-slate-900 cursor-pointer transition-colors" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Preço Padrão <ArrowUpDown size={14} />
        </div>
      ),
      cell: info => <div className="text-right font-bold text-emerald-600 min-w-[90px] border border-emerald-100 bg-emerald-50/50 px-2.5 py-1 rounded-md inline-block float-right">R$ {Number(info.getValue() || 0).toLocaleString('pt-BR', {minimumFractionDigits:2})}</div>,
    },
    {
      id: 'acoes',
      header: '',
      cell: ({ row }) => (
        <div className="flex justify-end gap-2 opacity-50 hover:opacity-100 transition-opacity">
          <button onClick={() => openEdit(row.original)} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors" title="Editar">
            <Edit2 size={16} />
          </button>
          <button onClick={() => handleDelete(row.original.id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors" title="Excluir">
            <Trash2 size={16} />
          </button>
        </div>
      ),
    }
  ], []);

  const filteredData = useMemo(() => {
    if (!globalFilter) return data;
    const fuse = new Fuse(data, {
      keys: ['descricao', 'codigo', 'fornecedor', 'categoria'],
      threshold: 0.3,
      distance: 100,
    });
    return fuse.search(globalFilter).map(res => res.item);
  }, [data, globalFilter]);

  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: { pageSize: 15 }
    }
  });

  return (
    <div className="p-8 max-w-[1600px] mx-auto pb-24">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h2 className="flex items-center gap-3 text-3xl font-bold tracking-tight text-slate-900">
          <div className="p-2.5 bg-emerald-500/10 rounded-xl text-emerald-600"><Package size={28} /></div> 
          Catálogo Escalonável
        </h2>
        <p className="text-slate-500 mt-2 ml-14">TanStack Table suporta renderização ultrarrápida de +5.000 peças filtráveis instantaneamente.</p>
      </motion.div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-4 bg-slate-50/50">
          <div className="relative flex-1 max-w-lg">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              placeholder="Fuzzy Search: Busque instantaneamente por REF, Óleo, Aditivo..."
              value={globalFilter ?? ''}
              onChange={(e) => setGlobalFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all shadow-sm font-medium"
            />
          </div>
          <button onClick={openNew} className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-xl shadow-sm hover:bg-emerald-700 transition-colors">
            <Plus size={18} /> Novo Produto
          </button>
        </div>

        <div className="overflow-x-auto min-h-[500px]">
          <table className="w-full text-sm text-left relative">
            <thead className="bg-slate-50/80 sticky top-0 border-b border-slate-200 text-xs uppercase font-semibold text-slate-500 shadow-sm z-10 transition-colors">
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <th key={header.id} className="px-6 py-4">
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-slate-100">
              {table.getRowModel().rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center justify-center text-slate-400">
                      <Package size={48} className="mb-4 opacity-50" />
                      <p className="text-base font-medium">Nenhum produto em catálogo</p>
                    </div>
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map(row => (
                  <tr key={row.id} className="hover:bg-slate-50/80 transition-colors group">
                    {row.getVisibleCells().map(cell => (
                      <td key={cell.id} className="px-6 py-4">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* TanStack Table Pagination */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-sm text-slate-500">
          <div className="flex items-center gap-2 font-medium">
            <span>Página {table.getState().pagination.pageIndex + 1} de {table.getPageCount() || 1}</span>
            <select
              value={table.getState().pagination.pageSize}
              onChange={e => { table.setPageSize(Number(e.target.value)) }}
              className="bg-white border border-slate-200 rounded px-2 py-1 ml-4 focus:outline-none focus:border-emerald-500"
            >
              {[15, 30, 50, 100].map(pageSize => (
                <option key={pageSize} value={pageSize}>Mostrar {pageSize}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} className="p-1 rounded-md bg-white border border-slate-200 text-slate-600 disabled:opacity-30 hover:bg-slate-100">
              <ChevronLeft size={18} />
            </button>
            <button onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} className="p-1 rounded-md bg-white border border-slate-200 text-slate-600 disabled:opacity-30 hover:bg-slate-100">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
            >
              <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50/50">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  {editing ? <Edit2 size={20} className="text-emerald-600" /> : <Plus size={20} className="text-emerald-600" />} 
                  {editing ? 'Editar Preços do Produto' : 'Novo Produto'}
                </h3>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-md hover:bg-slate-100 transiton-colors">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleSave} className="p-6 overflow-y-auto max-h-[70vh]">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Código / REF</label>
                    <input value={codigo} onChange={e => setCodigo(e.target.value)} placeholder="Opcional" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-mono" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Fornecedor / Marca</label>
                    <input value={fornecedor} onChange={e => setFornecedor(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all" />
                  </div>
                  <div className="md:col-span-2 space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Descrição do Produto <span className="text-red-500">*</span></label>
                    <input required value={descricao} onChange={e => setDescricao(e.target.value)} placeholder="Ex: Óleo Lubrificante 5W30 Sintético 1L" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-slate-900 font-medium" />
                  </div>
                </div>

                <h4 className="text-sm font-bold text-slate-900 border-b border-slate-200 mb-4 pb-2">Precificação (Tabelas)</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Preço de Custo</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium font-mono text-sm">R$</span>
                      <input required type="number" step="0.01" value={precoCusto} onChange={e => setPrecoCusto(e.target.value)} className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-right font-mono font-semibold" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Varejo (Padrão)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium font-mono text-sm">R$</span>
                      <input required type="number" step="0.01" value={precoVarejo} onChange={e => setPrecoVarejo(e.target.value)} className="w-full pl-9 pr-3 py-2 bg-emerald-50 border border-emerald-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-right font-mono font-bold text-emerald-700" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-blue-600 uppercase tracking-wider">Frota</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium font-mono text-sm">R$</span>
                      <input type="number" step="0.01" value={precoFrota} onChange={e => setPrecoFrota(e.target.value)} className="w-full pl-9 pr-3 py-2 bg-blue-50 border border-blue-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-right font-mono font-bold text-blue-700" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-orange-600 uppercase tracking-wider">Balcão Direto</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium font-mono text-sm">R$</span>
                      <input type="number" step="0.01" value={precoBalcao} onChange={e => setPrecoBalcao(e.target.value)} className="w-full pl-9 pr-3 py-2 bg-orange-50 border border-orange-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-right font-mono font-bold text-orange-700" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-purple-600 uppercase tracking-wider">Atacado</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium font-mono text-sm">R$</span>
                      <input type="number" step="0.01" value={precoAtacado} onChange={e => setPrecoAtacado(e.target.value)} className="w-full pl-9 pr-3 py-2 bg-purple-50 border border-purple-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-right font-mono font-bold text-purple-700" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-rose-600 uppercase tracking-wider">Promoção Especial</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium font-mono text-sm">R$</span>
                      <input type="number" step="0.01" value={precoPromo} onChange={e => setPrecoPromo(e.target.value)} className="w-full pl-9 pr-3 py-2 bg-rose-50 border border-rose-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all text-right font-mono font-bold text-rose-700" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Estoque Atual</label>
                    <input type="number" value={estoque} onChange={e => setEstoque(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-mono font-semibold" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Alerta Estoque Min.</label>
                    <input type="number" value={estoqueMinimo} onChange={e => setEstoqueMinimo(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-mono font-semibold" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Unidade</label>
                    <select value={unidade} onChange={e => setUnidade(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-mono font-semibold">
                      <option value="UN">UN</option>
                      <option value="L">Litros (L)</option>
                      <option value="KG">Quilos (KG)</option>
                      <option value="GL">Galão</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
                  <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 shadow-sm transition-colors">
                    Cancelar
                  </button>
                  <button type="submit" className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 shadow-md transition-all">
                    <Check size={18} /> {editing ? 'Salvar Configurações' : 'Disponibilizar Produto'}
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
