'use client'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import { LayoutDashboard, Users, Car, Package, PenTool, Settings, LogOut, Hexagon, ShieldAlert, HardHat, Database, Table2, Trophy } from 'lucide-react'
import { motion } from 'framer-motion'

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/clientes', icon: Users, label: 'Clientes' },
  { href: '/veiculos', icon: Car, label: 'Veículos' },
  { href: '/produtos', icon: Package, label: 'Estoque / Catálogo' },
  { href: '/os', icon: PenTool, label: 'Ordens de Serviço' },
  { href: '/funcionarios', icon: HardHat, label: 'Equipe / Mecânicos' },
  { href: '/especificacoes', icon: Database, label: 'Especificações' },
  { href: '/tabelas-auxiliares', icon: Table2, label: 'Tabelas Auxiliares' },
  { href: '/pontuacao', icon: Trophy, label: 'Pontuação' },
  { href: '/usuarios', icon: Settings, label: 'Usuários' },
  { href: '/auditoria', icon: ShieldAlert, label: 'Auditoria Logs' },
]

export default function Sidebar({ user }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  return (
    <aside className="w-[260px] glass border-r flex flex-col fixed inset-y-0 left-0 z-50 transition-all duration-300">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-blue-400 flex items-center justify-center text-white shadow-lg shadow-primary/20">
          <Hexagon size={22} fill="currentColor" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-slate-900 tracking-tight">Chaparral</h1>
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mt-0.5">OS System</span>
        </div>
      </div>

      <nav className="flex-1 px-3 py-2 flex flex-col gap-1.5 overflow-y-auto">
        {navItems
          .filter(item => {
            if (user?.perfil === 'user') {
              return item.href === '/os'
            }
            return true
          })
          .map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'text-primary' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/50'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-primary/10 rounded-lg"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <Icon size={18} className="relative z-10" />
                <span className="relative z-10">{item.label}</span>
              </Link>
            )
          })}
      </nav>

      <div className="p-4 border-t border-slate-200/50 bg-white/30 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center font-bold text-sm text-primary">
            {user?.nome?.charAt(0) || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-slate-900 truncate">{user?.nome}</div>
            <div className="text-xs text-slate-500 capitalize">{user?.perfil}</div>
          </div>
          <button 
            onClick={handleLogout}
            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
            title="Sair"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </aside>
  )
}
