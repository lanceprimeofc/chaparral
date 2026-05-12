'use client'
import { useState, useEffect, useCallback } from 'react'
import { Database } from 'lucide-react'
import { motion } from 'framer-motion'
import EditableDataGrid from '@/components/EditableDataGrid'

const COLUMNS = [
  { accessorKey: 'id', header: 'ID', size: 50, meta: { readOnly: true } },
  { accessorKey: 'montadora', header: 'Montadora', size: 120 },
  { accessorKey: 'modeloRef', header: 'Modelo', size: 140 },
  { accessorKey: 'motorRef', header: 'Motor', size: 80 },
  { accessorKey: 'anoInicio', header: 'Ano Início', size: 90, meta: { type: 'number' } },
  { accessorKey: 'anoFim', header: 'Ano Fim', size: 80, meta: { type: 'number' } },
  {
    accessorKey: 'tipoVeiculo', header: 'Tipo', size: 110,
    meta: {
      type: 'select',
      options: ['Passeio', 'Utilitário', 'Motocicleta', 'Pesados', 'Passeio D', 'Utilitário D', 'Nauticos'],
    },
  },
  { accessorKey: 'apiSpec', header: 'API', size: 80 },
  { accessorKey: 'saeSpec', header: 'SAE', size: 80 },
  { accessorKey: 'viscosidade', header: 'Viscosidade', size: 100 },
  {
    accessorKey: 'tipoOleo', header: 'Tipo Óleo', size: 120,
    meta: {
      type: 'select',
      options: ['Mineral', 'Hidro-Craqueado', 'Semi-Sintético', 'Sintético'],
    },
  },
  { accessorKey: 'litrosCarter', header: 'Litros', size: 70, meta: { type: 'number', step: 0.1 } },
  { accessorKey: 'kmNormal', header: 'KM Normal', size: 100, meta: { type: 'number', format: (v) => v ? `${Number(v).toLocaleString('pt-BR')} km` : '—' } },
  { accessorKey: 'kmSevero', header: 'KM Severo', size: 100, meta: { type: 'number', format: (v) => v ? `${Number(v).toLocaleString('pt-BR')} km` : '—' } },
  { accessorKey: 'saeDiferencial', header: 'SAE Dif.', size: 80 },
  { accessorKey: 'apiDiferencial', header: 'API Dif.', size: 80 },
  { accessorKey: 'litrosDiferencial', header: 'L. Dif.', size: 70, meta: { type: 'number', step: 0.1 } },
  { accessorKey: 'filtroOleoRef', header: 'Filtro Óleo', size: 100 },
  { accessorKey: 'filtroArRef', header: 'Filtro Ar', size: 100 },
  { accessorKey: 'filtroCombRef', header: 'Filtro Comb.', size: 100 },
  { accessorKey: 'filtroArCondRef', header: 'Filtro AC', size: 100 },
  { accessorKey: 'fluidoFreio', header: 'Freio', size: 70 },
  { accessorKey: 'direcao', header: 'Direção', size: 80 },
  { accessorKey: 'torqueRoda', header: 'Torque', size: 80 },
  { accessorKey: 'observacoes', header: 'Obs', size: 150 },
]

export default function EspecificacoesPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/especificacoes')
      if (res.ok) setData(await res.json())
    } catch (err) {
      console.error('Erro ao buscar especificações:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleSaveRow = useCallback(async (rowIndex, rowData, columnId, value) => {
    if (!rowData.id) return
    try {
      await fetch(`/api/especificacoes?id=${rowData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [columnId]: value }),
      })
      setData((prev) => prev.map((r, i) => (i === rowIndex ? { ...r, [columnId]: value } : r)))
    } catch (err) {
      console.error('Erro ao salvar:', err)
    }
  }, [])

  const handleDeleteRow = useCallback(async (rowIndex, rowData) => {
    if (!rowData.id) return
    try {
      await fetch(`/api/especificacoes?id=${rowData.id}`, { method: 'DELETE' })
      setData((prev) => prev.filter((_, i) => i !== rowIndex))
    } catch (err) {
      console.error('Erro ao excluir:', err)
    }
  }, [])

  const handleAddRow = useCallback(async () => {
    try {
      const res = await fetch('/api/especificacoes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          montadora: '',
          modeloRef: '',
          motorRef: '',
          anoInicio: new Date().getFullYear(),
          viscosidade: '',
          litrosCarter: 0,
        }),
      })
      if (res.ok) {
        const created = await res.json()
        setData((prev) => [...prev, created])
      }
    } catch (err) {
      console.error('Erro ao criar:', err)
    }
  }, [])

  return (
    <div className="p-8 max-w-[2000px] mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h2 className="flex items-center gap-3 text-3xl font-bold tracking-tight text-slate-900">
          <div className="p-2.5 bg-orange-500/10 rounded-xl text-orange-600">
            <Database size={28} />
          </div>
          Especificações de Veículos
        </h2>
        <p className="text-slate-500 mt-2 ml-14">
          Base de dados técnica — Óleos, Filtros, KMs e Capacidades por modelo
        </p>
      </motion.div>

      <EditableDataGrid
        columns={COLUMNS}
        data={data}
        onSaveRow={handleSaveRow}
        onDeleteRow={handleDeleteRow}
        onAddRow={handleAddRow}
        title="Especificações Técnicas"
        icon={<Database size={22} />}
        loading={loading}
        emptyMessage="Nenhuma especificação cadastrada. Clique em 'Novo' para começar."
      />
    </div>
  )
}
