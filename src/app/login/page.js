'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Hexagon, Lock, LogIn, Mail } from 'lucide-react'
import { motion } from 'framer-motion'

export default function LoginPage() {
  const [login, setLogin] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleAcesso(e) {
    e.preventDefault();
    setLoading(true); setErro('');
    
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login, senha })
      });
      const payload = await res.json().catch(() => ({}));
      if (res.ok) {
        const dest = payload.user?.perfil === 'user' ? '/os' : '/dashboard';
        router.push(dest);
        router.refresh();
      } else {
        setErro(payload.error || 'Credenciais inválidas');
      }
    } catch(err) {
      setErro('Erro no servidor');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background radial gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-100 via-slate-50 to-slate-100 pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, type: 'spring', damping: 25 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl shadow-blue-900/5 border border-white/40 overflow-hidden">
          <div className="px-8 pt-12 pb-8 flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-400 flex items-center justify-center text-white shadow-lg shadow-blue-500/30 mb-6 relative">
              <div className="absolute inset-0 bg-white/20 rounded-2xl animate-pulse" style={{ animationDuration: '3s' }} />
              <Hexagon size={36} fill="currentColor" className="relative z-10" />
            </div>
            
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-2">Acesse sua conta</h1>
            <p className="text-sm font-medium text-slate-500 text-center max-w-[250px]">
              Insira suas credenciais corporativas do Chaparral OS.
            </p>
          </div>

          <form onSubmit={handleAcesso} className="px-8 pb-10">
            {erro && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mb-6">
                <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-sm font-semibold rounded-xl text-center">
                  ⚠️ {erro}
                </div>
              </motion.div>
            )}

            <div className="space-y-5 mb-8">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide ml-1">Login (ID Corporativo)</label>
                <div className="relative">
                  <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    required 
                    autoFocus
                    placeholder="usuario.sobrenome"
                    value={login} 
                    onChange={e => setLogin(e.target.value)} 
                    className="w-full pl-10 pr-4 py-3 bg-slate-50/50 border border-slate-200 rounded-xl text-slate-900 font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center ml-1">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Senha Secreta</label>
                  <a href="#" className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors">Esqueceu?</a>
                </div>
                <div className="relative">
                  <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    required 
                    type="password" 
                    placeholder="••••••••••"
                    value={senha} 
                    onChange={e => setSenha(e.target.value)} 
                    className="w-full pl-10 pr-4 py-3 bg-slate-50/50 border border-slate-200 rounded-xl text-slate-900 font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-mono tracking-widest"
                  />
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full relative flex items-center justify-center gap-2 py-3.5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white rounded-xl text-sm font-bold shadow-lg shadow-slate-900/20 transition-all"
            >
              <span className="relative z-10">{loading ? 'Verificando...' : 'Entrar na Plataforma'}</span>
              {!loading && <LogIn size={18} className="relative z-10" />}
            </button>
            <p className="mt-8 text-center text-xs font-medium text-slate-400">
              Uso interno exclusivo • Protegido por criptografia
            </p>
          </form>
        </div>
      </motion.div>
    </div>
  )
}
