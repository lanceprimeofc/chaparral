'use client'
import { useState, useEffect, useMemo, useCallback } from 'react'
import { Table2, Droplets, Car, Gauge, FlaskConical, Fuel, Factory, Cog } from 'lucide-react'
import { motion } from 'framer-motion'
import EditableDataGrid from '@/components/EditableDataGrid'
import { cn } from '@/lib/utils'

// ─── Configuração das Tabs ───────────────────────────────
const TABS = [
  {
    key: 'TipoOleo',
    label: 'Tipos de Óleo',
    icon: Droplets,
    columns: [
      { accessorKey: 'id', header: 'ID', size: 60, meta: { readOnly: true } },
      { accessorKey: 'nome', header: 'Nome', size: 200 },
      { accessorKey: 'classificacao', header: 'Classificação', size: 120, meta: { type: 'number' } },
    ],
    empty: { nome: '', classificacao: 0 },
  },
  {
    key: 'ClassificacaoVeiculo',
    label: 'Classificação Veículos',
    icon: Car,
    columns: [
      { accessorKey: 'id', header: 'ID', size: 60, meta: { readOnly: true } },
      { accessorKey: 'tipo', header: 'Tipo', size: 180 },
      { accessorKey: 'definicao', header: 'Definição', size: 400 },
    ],
    empty: { tipo: '', definicao: '' },
  },
  {
    key: 'TipoFluido',
    label: 'Tipos de Fluido',
    icon: FlaskConical,
    columns: [
      { accessorKey: 'id', header: 'ID', size: 60, meta: { readOnly: true } },
      { accessorKey: 'nome', header: 'Nome', size: 200 },
      { accessorKey: 'classificacao', header: 'Classificação', size: 120, meta: { type: 'number' } },
    ],
    empty: { nome: '', classificacao: 0 },
  },
  {
    key: 'ClassificacaoAPI',
    label: 'Classificação API',
    icon: Gauge,
    columns: [
      { accessorKey: 'id', header: 'ID', size: 60, meta: { readOnly: true } },
      { accessorKey: 'qualidade', header: 'Qualidade', size: 200 },
      { accessorKey: 'classificacao', header: 'Classificação', size: 120, meta: { type: 'number' } },
    ],
    empty: { qualidade: '', classificacao: 0 },
  },
  {
    key: 'ClassificacaoSAE',
    label: 'Classificação SAE',
    icon: Gauge,
    columns: [
      { accessorKey: 'id', header: 'ID', size: 60, meta: { readOnly: true } },
      { accessorKey: 'sae', header: 'SAE', size: 200 },
      { accessorKey: 'classificacao', header: 'Classificação', size: 120, meta: { type: 'number' } },
    ],
    empty: { sae: '', classificacao: 0 },
  },
  {
    key: 'Combustivel',
    label: 'Combustíveis',
    icon: Fuel,
    columns: [
      { accessorKey: 'id', header: 'ID', size: 60, meta: { readOnly: true } },
      { accessorKey: 'nome', header: 'Nome', size: 200 },
    ],
    empty: { nome: '' },
  },
  {
    key: 'MarcaVeiculo',
    label: 'Marcas de Veículos',
    icon: Factory,
    columns: [
      { accessorKey: 'id', header: 'ID', size: 60, meta: { readOnly: true } },
      { accessorKey: 'nome', header: 'Nome', size: 200 },
    ],
    empty: { nome: '' },
  },
  {
    key: 'TipoTransmissao',
    label: 'Tipos de Transmissão',
    icon: Cog,
    columns: [
      { accessorKey: 'id', header: 'ID', size: 60, meta: { readOnly: true } },
      { accessorKey: 'nome', header: 'Nome', size: 200 },
    ],
    empty: { nome: '' },
  },
]

export default function TabelasAuxiliaresPage() {
  const [activeTab, setActiveTab] = useState(TABS[0].key)
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  const tab = useMemo(() => TABS.find((t) => t.key === activeTab), [activeTab])

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/tabelas-auxiliares?tabela=${activeTab}`)
      if (res.ok) setData(await res.json())
    } catch (err) {
      console.error('Erro ao buscar dados:', err)
    } finally {
      setLoading(false)
    }
  }, [activeTab])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleSaveRow = useCallback(async (rowIndex, rowData, columnId, value) => {
    if (!rowData.id) return
    try {
      await fetch('/api/tabelas-auxiliares', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tabela: activeTab,
          id: rowData.id,
          data: { [columnId]: value },
        }),
      })
      // Atualizar local
      setData((prev) => prev.map((r, i) => (i === rowIndex ? { ...r, [columnId]: value } : r)))
    } catch (err) {
      console.error('Erro ao salvar:', err)
    }
  }, [activeTab])

  const handleDeleteRow = useCallback(async (rowIndex, rowData) => {
    if (!rowData.id) return
    try {
      await fetch(`/api/tabelas-auxiliares?tabela=${activeTab}&id=${rowData.id}`, {
        method: 'DELETE',
      })
      setData((prev) => prev.filter((_, i) => i !== rowIndex))
    } catch (err) {
      console.error('Erro ao excluir:', err)
    }
  }, [activeTab])

  const handleAddRow = useCallback(async () => {
    try {
      const res = await fetch('/api/tabelas-auxiliares', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tabela: activeTab,
          data: tab.empty,
        }),
      })
      if (res.ok) {
        const created = await res.json()
        setData((prev) => [...prev, created])
      }
    } catch (err) {
      console.error('Erro ao criar:', err)
    }
  }, [activeTab, tab])

  const TabIcon = tab?.icon || Table2

  return (
    <div className="p-8 max-w-[1600px] mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h2 className="flex items-center gap-3 text-3xl font-bold tracking-tight text-slate-900">
          <div className="p-2.5 bg-orange-500/10 rounded-xl text-orange-600">
            <Table2 size={28} />
          </div>
          Tabelas Auxiliares
        </h2>
        <p className="text-slate-500 mt-2 ml-14">
          Gerencie os dados de referência do sistema — edição estilo Excel
        </p>
      </motion.div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6 bg-white rounded-xl p-2 border border-slate-200 shadow-sm">
        {TABS.map((t) => {
          const Icon = t.icon
          const isActive = activeTab === t.key
          return (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={cn(
                'flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all',
                isActive
                  ? 'bg-orange-600 text-white shadow-md shadow-orange-500/20'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              )}
            >
              <Icon size={16} />
              {t.label}
            </button>
          )
        })}
      </div>

      {/* Grid */}
      <EditableDataGrid
        key={activeTab}
        columns={tab.columns}
        data={data}
        onSaveRow={handleSaveRow}
        onDeleteRow={handleDeleteRow}
        onAddRow={handleAddRow}
        title={tab.label}
        icon={<TabIcon size={22} />}
        loading={loading}
        emptyMessage={`Nenhum registro em "${tab.label}"`}
      />
    </div>
  )
}
