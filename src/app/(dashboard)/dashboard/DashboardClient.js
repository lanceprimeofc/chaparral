'use client'
import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Calendar, Clock, Users, Car, Package, PenTool, Activity, TrendingUp, AlertTriangle, CalendarClock } from 'lucide-react'
import { motion } from 'framer-motion'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { cn } from '@/lib/utils'

export default function DashboardClient({
  user,
  stats,
  recentOS,
  estoqueBaixo = [],
  retornosProximos = [],
  manutencaoAlertas = [],
}) {
  const [dateTime, setDateTime] = useState(new Date());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const id = setInterval(() => setDateTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const fmtDate = (d) => mounted ? format(d, "EEEE, d 'de' MMMM", { locale: ptBR }) : '';
  const fmtTime = (d) => mounted ? format(d, 'HH:mm:ss') : '';

  function calcTotal(os) {
    return os.itens.reduce((sum, item) => sum + item.quantidade * item.valorUnit, 0);
  }

  // Mock data for Recharts (since db doesn't store daily cashflow yet)
  const chartData = [
    { name: 'Seg', total: 1200 },
    { name: 'Ter', total: 2100 },
    { name: 'Qua', total: 1800 },
    { name: 'Qui', total: 2600 },
    { name: 'Sex', total: 3400 },
    { name: 'Sáb', total: 4100 },
    { name: 'Dom', total: 800 },
  ];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemAnim = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="p-8 pb-12 max-w-[1600px] mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard Inteligente</h2>
          <p className="text-slate-500 mt-1">Bem-vindo(a) de volta, {user?.nome}. Aqui está a visão executiva de sua operação.</p>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-lg shadow-sm">
            <Calendar size={16} className="text-primary" />
            <span className="text-sm font-medium text-slate-700 capitalize">{fmtDate(dateTime)}</span>
          </div>
          <div className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-lg shadow-sm">
            <Clock size={16} className="text-primary" />
            <span className="text-sm font-medium text-slate-700 tabular-nums">{fmtTime(dateTime)}</span>
          </div>
        </div>
      </motion.div>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-4 gap-6"
      >
        {/* BENTO GRID: Stats */}
        <motion.div variants={itemAnim} className="bg-white border rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform duration-500">
            <Users size={80} />
          </div>
          <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Clientes da Base</div>
          <div className="text-4xl font-extrabold text-slate-900 tracking-tight">{stats.totalClientes}</div>
        </motion.div>

        <motion.div variants={itemAnim} className="bg-white border rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform duration-500 text-blue-600">
            <Car size={80} />
          </div>
          <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Veículos no Pátio</div>
          <div className="text-4xl font-extrabold text-slate-900 tracking-tight">{stats.totalVeiculos}</div>
        </motion.div>

        <motion.div variants={itemAnim} className="bg-white border rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform duration-500 text-orange-600">
            <PenTool size={80} />
          </div>
          <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Ordens de Serviço</div>
          <div className="text-4xl font-extrabold text-slate-900 tracking-tight">{stats.totalOS}</div>
        </motion.div>

        <motion.div variants={itemAnim} className="bg-white border rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform duration-500 text-emerald-600">
            <Package size={80} />
          </div>
          <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Produtos Ativos</div>
          <div className="text-4xl font-extrabold text-slate-900 tracking-tight">{stats.totalProdutos}</div>
        </motion.div>

        {/* BENTO GRID: Chart */}
        <motion.div variants={itemAnim} className="md:col-span-2 bg-white border rounded-2xl p-6 shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Activity size={18} className="text-primary" /> Relatório Financeiro (7 Dias)
            </h3>
          </div>
          <div className="flex-1 min-h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12 }} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12 }} 
                  tickFormatter={(value) => `R$${value/1000}k`}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
                  formatter={(value) => [`R$ ${value}`, 'Total']}
                />
                <Area 
                  type="monotone" 
                  dataKey="total" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={3} 
                  fillOpacity={1} 
                  fill="url(#colorTotal)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* BENTO GRID: Table */}
        <motion.div variants={itemAnim} className="md:col-span-2 bg-white border rounded-2xl p-0 shadow-sm overflow-hidden flex flex-col h-full max-h-[400px]">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 shrink-0">
            <h3 className="text-lg font-bold text-slate-900">Visitas Recentes (Pátio)</h3>
          </div>
          <div className="flex-1 overflow-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-white sticky top-0 text-xs uppercase font-semibold text-slate-500 border-b border-slate-100 shadow-sm">
                <tr>
                  <th className="px-6 py-4">OS</th>
                  <th className="px-6 py-4">Cliente / Veículo</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {recentOS.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-slate-500 font-medium">Nenhuma operação finalizada recentemente.</td>
                  </tr>
                ) : (
                  recentOS.map((os) => (
                    <tr key={os.id} className="hover:bg-slate-50/80 transition-colors group">
                      <td className="px-6 py-4 font-mono font-medium text-slate-900 group-hover:text-primary transition-colors">
                        #{os.id.toString().padStart(4, '0')}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-900">{os.veiculo?.cliente?.nome || '—'}</div>
                        <div className="text-[11px] font-bold text-slate-400 mt-0.5 uppercase tracking-wider">{os.veiculo ? `${os.veiculo.modelo} (${os.veiculo.placa})` : 'N/I'}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          "px-2.5 py-1 rounded-full text-xs font-bold tracking-wide border",
                          os.situacao === 'Finalizada' && "bg-emerald-50 text-emerald-700 border-emerald-200",
                          os.situacao === 'Aberta' && "bg-blue-50 text-blue-700 border-blue-200",
                          os.situacao === 'Cancelada' && "bg-slate-50 text-slate-600 border-slate-200"
                        )}>
                          {os.situacao}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-slate-900">
                        R$ {calcTotal(os).toLocaleString('pt-BR', {minimumFractionDigits:2})}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Manutenção preditiva (rodagem / 10k km) */}
        <motion.div variants={itemAnim} className="md:col-span-2 bg-white border border-amber-200 rounded-2xl p-0 shadow-sm overflow-hidden flex flex-col h-[350px]">
          <div className="p-4 border-b border-amber-100 flex items-center gap-3 bg-gradient-to-r from-amber-50 to-white shrink-0">
            <div className="p-2 bg-amber-100 text-amber-800 rounded-lg"><AlertTriangle size={20} /></div>
            <div>
              <h3 className="font-bold text-amber-950">Manutenção preditiva</h3>
              <p className="text-xs font-semibold text-amber-800/80">Rodagem média + intervalo 10.000 km / prazo — status Atenção</p>
            </div>
          </div>
          <div className="flex-1 overflow-auto p-4">
            {manutencaoAlertas.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-amber-300/80 h-full">
                <Activity size={32} className="mb-3 opacity-50" />
                <p className="text-sm font-semibold text-center">Nenhum veículo em zona de atenção pelo algoritmo.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {manutencaoAlertas.map((row) => (
                  <div key={row.veiculoId} className="flex justify-between items-center p-3 rounded-xl border border-slate-100 hover:border-amber-200 bg-white hover:shadow-md transition-all">
                    <div>
                      <div className="font-bold text-slate-900">{row.clienteNome || '—'}</div>
                      <div className="text-xs text-slate-500 font-medium">{row.modelo} • {row.placa}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-black text-amber-700">
                        {row.predictedDate ? new Date(row.predictedDate).toLocaleDateString('pt-BR') : '—'}
                      </div>
                      <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                        ~{Math.round(row.estimatedKmNow ?? 0)} km • alvo {row.targetKm ?? '—'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* BENTO GRID: Previsão de Retornos */}
        <motion.div variants={itemAnim} className="md:col-span-2 bg-white border border-blue-100 rounded-2xl p-0 shadow-sm overflow-hidden flex flex-col h-[350px]">
          <div className="p-4 border-b border-blue-100 flex items-center gap-3 bg-gradient-to-r from-blue-50 to-white shrink-0">
            <div className="p-2 bg-blue-100 text-blue-700 rounded-lg"><CalendarClock size={20} /></div>
            <div>
              <h3 className="font-bold text-blue-900">Radar de Retorno (CRM)</h3>
              <p className="text-xs font-semibold text-blue-600/70">Clientes com troca vencendo nos próximos 15 dias</p>
            </div>
          </div>
          <div className="flex-1 overflow-auto p-4">
            {retornosProximos.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-blue-300 h-full">
                <CalendarClock size={32} className="mb-3 opacity-50" />
                <p className="text-sm font-semibold">Nenhuma troca agendada pela IA para os próximos dias.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {retornosProximos.map(os => (
                  <div key={os.id} className="flex justify-between items-center p-3 rounded-xl border border-slate-100 hover:border-blue-200 bg-white hover:shadow-md transition-all">
                    <div>
                      <div className="font-bold text-slate-900">{os.veiculo?.cliente?.nome || '—'}</div>
                      <div className="text-xs text-slate-500 font-medium">OS #{os.id} • {os.veiculo?.modelo}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-black text-blue-600">{new Date(os.previsaoRetorno).toLocaleDateString('pt-BR')}</div>
                      <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Previsão Calculada</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* BENTO GRID: Alerta de Estoque */}
        <motion.div variants={itemAnim} className="md:col-span-2 bg-white border border-rose-100 rounded-2xl p-0 shadow-sm overflow-hidden flex flex-col h-[350px]">
          <div className="p-4 border-b border-rose-100 flex items-center gap-3 bg-gradient-to-r from-rose-50 to-white shrink-0">
            <div className="p-2 bg-rose-100 text-rose-700 rounded-lg"><AlertTriangle size={20} /></div>
            <div>
              <h3 className="font-bold text-rose-900">Ruptura de Estoque JIT</h3>
              <p className="text-xs font-semibold text-rose-600/70">Itens que cruzaram a linha de segurança mínima</p>
            </div>
          </div>
          <div className="flex-1 overflow-auto p-4">
            {estoqueBaixo.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-rose-300 h-full">
                <Package size={32} className="mb-3 opacity-50" />
                <p className="text-sm font-semibold">Estoque saudável. Nenhuma ruptura detectada.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {estoqueBaixo.map(item => (
                  <div key={item.id} className="flex justify-between items-center p-3 rounded-xl border border-slate-100 hover:border-rose-200 bg-white hover:shadow-md transition-all">
                    <div className="truncate flex-1 pr-4">
                      <div className="font-bold text-slate-900 truncate" title={item.descricao}>{item.codigo ? `[${item.codigo}] ` : ''}{item.descricao}</div>
                      <div className="text-xs text-slate-500 font-medium">{item.fornecedor || item.categoria}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-black text-rose-600"><span className="text-xl">{item.estoque}</span> <span className="text-xs opacity-70">{item.unidade}</span></div>
                      <div className="text-[10px] uppercase font-bold tracking-wider text-rose-400">Restantes • Min: {item.estoqueMinimo}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>

      </motion.div>
    </div>
  )
}
