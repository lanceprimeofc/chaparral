'use client'
import { useState, useCallback, useRef, useEffect, useMemo } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
} from '@tanstack/react-table'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus, Trash2, Save, Search, ArrowUpDown,
  ArrowUp, ArrowDown, Check, X, Loader2,
  Filter, ChevronDown,
} from 'lucide-react'
import { cn } from '@/lib/utils'

// ─── Célula Editável ─────────────────────────────────────
function EditableCell({ getValue, row, column, table }) {
  const initialValue = getValue()
  const [value, setValue] = useState(initialValue)
  const [editing, setEditing] = useState(false)
  const inputRef = useRef(null)
  const columnMeta = column.columnDef.meta

  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [editing])

  const onSave = useCallback(() => {
    setEditing(false)
    if (value !== initialValue) {
      table.options.meta?.updateCell(row.index, column.id, value)
    }
  }, [value, initialValue, row.index, column.id, table.options.meta])

  const onKeyDown = useCallback((e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      onSave()
    }
    if (e.key === 'Escape') {
      setValue(initialValue)
      setEditing(false)
    }
    if (e.key === 'Tab') {
      onSave()
    }
  }, [onSave, initialValue])

  // Tipo de input baseado na meta da coluna
  if (editing) {
    if (columnMeta?.type === 'select') {
      return (
        <select
          ref={inputRef}
          value={value ?? ''}
          onChange={(e) => setValue(e.target.value)}
          onBlur={onSave}
          onKeyDown={onKeyDown}
          className="w-full px-2 py-1 text-sm bg-white border-2 border-orange-400 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500/30 shadow-inner"
        >
          {columnMeta.options?.map((opt) => (
            <option key={opt.value ?? opt} value={opt.value ?? opt}>
              {opt.label ?? opt}
            </option>
          ))}
        </select>
      )
    }

    if (columnMeta?.type === 'boolean') {
      return (
        <div className="flex items-center justify-center">
          <button
            onClick={() => {
              const newVal = !value
              setValue(newVal)
              table.options.meta?.updateCell(row.index, column.id, newVal)
              setEditing(false)
            }}
            className={cn(
              'w-7 h-7 rounded-md border-2 flex items-center justify-center transition-all',
              value
                ? 'bg-emerald-500 border-emerald-600 text-white'
                : 'bg-white border-slate-300 text-transparent hover:border-slate-400'
            )}
          >
            <Check size={14} strokeWidth={3} />
          </button>
        </div>
      )
    }

    return (
      <input
        ref={inputRef}
        type={columnMeta?.type === 'number' ? 'number' : 'text'}
        step={columnMeta?.step ?? 'any'}
        value={value ?? ''}
        onChange={(e) => {
          const v = columnMeta?.type === 'number'
            ? (e.target.value === '' ? null : parseFloat(e.target.value))
            : e.target.value
          setValue(v)
        }}
        onBlur={onSave}
        onKeyDown={onKeyDown}
        className="w-full px-2 py-1 text-sm bg-white border-2 border-orange-400 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500/30 shadow-inner font-mono"
      />
    )
  }

  // Modo visualização — duplo clique para editar
  if (columnMeta?.type === 'boolean') {
    return (
      <div
        className="flex items-center justify-center cursor-pointer"
        onDoubleClick={() => setEditing(true)}
      >
        <div className={cn(
          'w-6 h-6 rounded-md border flex items-center justify-center transition-all',
          value
            ? 'bg-emerald-50 border-emerald-300 text-emerald-600'
            : 'bg-slate-50 border-slate-200 text-transparent'
        )}>
          <Check size={12} strokeWidth={3} />
        </div>
      </div>
    )
  }

  const displayValue = value ?? ''
  const formatted = columnMeta?.format ? columnMeta.format(displayValue) : String(displayValue)

  return (
    <div
      onDoubleClick={() => setEditing(true)}
      className={cn(
        'px-2 py-1.5 cursor-text rounded-md transition-all min-h-[32px] flex items-center',
        'hover:bg-orange-50/50 hover:ring-1 hover:ring-orange-200',
        columnMeta?.type === 'number' && 'justify-end font-mono',
        !displayValue && 'text-slate-300 italic'
      )}
      title="Duplo clique para editar"
    >
      {formatted || '—'}
    </div>
  )
}

// ─── Coluna de Filtro ────────────────────────────────────
function ColumnFilter({ column }) {
  const [open, setOpen] = useState(false)
  const value = column.getFilterValue() ?? ''

  return (
    <div className="relative inline-flex">
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          'p-1 rounded transition-colors',
          value ? 'text-orange-500 bg-orange-50' : 'text-slate-400 hover:text-slate-600'
        )}
      >
        <Filter size={12} />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 z-20 bg-white border border-slate-200 rounded-lg shadow-lg p-2 min-w-[160px]">
          <input
            type="text"
            value={value}
            onChange={(e) => column.setFilterValue(e.target.value || undefined)}
            placeholder="Filtrar..."
            className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-orange-400"
            autoFocus
          />
          {value && (
            <button
              onClick={() => { column.setFilterValue(undefined); setOpen(false) }}
              className="mt-1 text-xs text-rose-500 hover:text-rose-700 w-full text-left px-1"
            >
              Limpar filtro
            </button>
          )}
        </div>
      )}
    </div>
  )
}

// ─── Componente Principal ────────────────────────────────
/**
 * EditableDataGrid — Grid editável estilo Excel com TanStack Table
 *
 * @param {object} props
 * @param {Array} props.columns - Definição das colunas TanStack
 * @param {Array} props.data - Array de dados
 * @param {function} props.onSaveRow - Callback (rowIndex, rowData) ao salvar uma linha
 * @param {function} props.onDeleteRow - Callback (rowIndex, rowData) ao deletar uma linha
 * @param {function} props.onAddRow - Callback para criar nova linha (retorna dados padrão)
 * @param {string} props.title - Título do grid
 * @param {React.ReactNode} props.icon - Ícone do título
 * @param {boolean} props.loading - Estado de carregamento
 * @param {string} props.emptyMessage - Mensagem quando vazio
 * @param {boolean} props.readOnly - Desabilitar edição
 */
export default function EditableDataGrid({
  columns,
  data,
  onSaveRow,
  onDeleteRow,
  onAddRow,
  title = 'Dados',
  icon,
  loading = false,
  emptyMessage = 'Nenhum registro encontrado',
  readOnly = false,
}) {
  const [sorting, setSorting] = useState([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [pendingSaves, setPendingSaves] = useState({})
  const [deletingRows, setDeletingRows] = useState(new Set())
  const saveTimers = useRef({})

  // Inject EditableCell como default cell se não for readOnly
  const processedColumns = useMemo(() => {
    if (readOnly) return columns

    return columns.map((col) => {
      if (col.meta?.readOnly) return col
      return {
        ...col,
        cell: col.cell ?? EditableCell,
      }
    })
  }, [columns, readOnly])

  const table = useReactTable({
    data,
    columns: processedColumns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    meta: {
      updateCell: (rowIndex, columnId, value) => {
        const row = data[rowIndex]
        if (!row) return

        const key = `${rowIndex}-${columnId}`
        setPendingSaves((prev) => ({ ...prev, [key]: true }))

        // Debounce save - 600ms
        clearTimeout(saveTimers.current[key])
        saveTimers.current[key] = setTimeout(() => {
          const updatedRow = { ...row, [columnId]: value }
          onSaveRow?.(rowIndex, updatedRow, columnId, value)
          setPendingSaves((prev) => {
            const next = { ...prev }
            delete next[key]
            return next
          })
        }, 600)
      },
    },
  })

  const hasPendingSaves = Object.keys(pendingSaves).length > 0

  async function handleDelete(rowIndex) {
    const row = data[rowIndex]
    if (!row) return
    if (!confirm('Deseja excluir este registro?')) return

    setDeletingRows((prev) => new Set([...prev, rowIndex]))
    try {
      await onDeleteRow?.(rowIndex, row)
    } finally {
      setDeletingRows((prev) => {
        const next = new Set(prev)
        next.delete(rowIndex)
        return next
      })
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-gradient-to-r from-slate-50 to-white border-b border-slate-100">
        <div className="flex items-center gap-3">
          {icon && (
            <div className="p-2 bg-orange-500/10 rounded-xl text-orange-600">
              {icon}
            </div>
          )}
          <div>
            <h3 className="text-lg font-bold text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {data.length} registro{data.length !== 1 ? 's' : ''}
              {hasPendingSaves && (
                <span className="ml-2 text-orange-500 animate-pulse">
                  <Loader2 size={10} className="inline animate-spin mr-1" />
                  Salvando...
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Busca global */}
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              placeholder="Buscar..."
              className="pl-8 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all w-48"
            />
          </div>

          {/* Botão Adicionar */}
          {!readOnly && onAddRow && (
            <button
              onClick={onAddRow}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-orange-600 text-white text-sm font-semibold rounded-lg shadow-sm hover:bg-orange-700 transition-colors"
            >
              <Plus size={16} /> Novo
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={32} className="animate-spin text-orange-500" />
          </div>
        ) : data.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <Search size={48} className="mb-4 opacity-30" />
            <p className="text-sm font-medium">{emptyMessage}</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id} className="bg-slate-50/80 border-b border-slate-200">
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      className="px-3 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider select-none"
                      style={{ width: header.column.columnDef.size }}
                    >
                      <div className="flex items-center gap-1.5">
                        <span
                          className={cn(
                            'cursor-pointer hover:text-slate-700 transition-colors flex items-center gap-1',
                            header.column.getIsSorted() && 'text-orange-600'
                          )}
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {header.column.getIsSorted() === 'asc' && <ArrowUp size={10} />}
                          {header.column.getIsSorted() === 'desc' && <ArrowDown size={10} />}
                          {!header.column.getIsSorted() && <ArrowUpDown size={10} className="opacity-30" />}
                        </span>
                        {header.column.getCanFilter() && (
                          <ColumnFilter column={header.column} />
                        )}
                      </div>
                    </th>
                  ))}
                  {!readOnly && onDeleteRow && (
                    <th className="px-3 py-3 w-12"></th>
                  )}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-slate-100">
              <AnimatePresence>
                {table.getRowModel().rows.map((row) => {
                  const isDeleting = deletingRows.has(row.index)
                  return (
                    <motion.tr
                      key={row.id}
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: isDeleting ? 0.3 : 1, y: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.15 }}
                      className={cn(
                        'hover:bg-slate-50/60 transition-colors',
                        row.index % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'
                      )}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id} className="px-3 py-1">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                      {!readOnly && onDeleteRow && (
                        <td className="px-3 py-1">
                          <button
                            onClick={() => handleDelete(row.index)}
                            disabled={isDeleting}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors disabled:opacity-30"
                            title="Excluir"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      )}
                    </motion.tr>
                  )
                })}
              </AnimatePresence>
            </tbody>
          </table>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span>
          {table.getFilteredRowModel().rows.length} de {data.length} registro{data.length !== 1 ? 's' : ''}
        </span>
        <span className="text-slate-400">
          Duplo clique na célula para editar • Enter para salvar • Esc para cancelar
        </span>
      </div>
    </div>
  )
}
