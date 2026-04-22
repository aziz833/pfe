"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import axios from "axios"
import { useAuthStore } from "@/lib/store"
import { Eye, EyeOff, Lock, Mail, ShieldCheck, ArrowRight, Zap } from "lucide-react"
import { motion } from "framer-motion"
import NetinfoLogo from "@/components/layout/NetinfoLogo"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  
  const router = useRouter()
  const setToken = useAuthStore((state) => state.setToken)
  const setUser = useAuthStore((state) => state.setUser)

  const testAccounts = [
    { role: "Chef de Projet", email: "manager@pfe.com", password: "Manager123", color: "#06B6D4" },
    { role: "Team Lead", email: "teamlead@pfe.com", password: "TeamLead123", color: "#8B5CF6" },
    { role: "Développeur", email: "dev@pfe.com", password: "Dev123", color: "#10B981" },
  ]

  const redirectByRole = (role: string) => {
    if (role === "chef_projet" || role === "PROJECT_MANAGER" || role === "PRODUCT_OWNER") {
      router.replace("/dashboard")
      return
    }
    if (role === "team_lead" || role === "TEAM_LEAD") {
      router.replace("/team-lead-dashboard")
      return
    }
    if (role === "developpeur" || role === "DEVELOPER") {
      router.replace("/developer-dashboard")
      return
    }
    if (role === "client" || role === "CLIENT") {
      router.replace("/client-dashboard")
      return
    }
    router.replace("/dashboard")
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)
    
    try {
      const params = new URLSearchParams()
      params.append("username", email)
      params.append("password", password)
      
      const res = await axios.post("http://localhost:8000/api/auth/login", params, {
        headers: { "Content-Type": "application/x-www-form-urlencoded" }
      })
      setToken(res.data.access_token)
      const loggedUser = {
        role: res.data.role,
        id: res.data.user_id,
        full_name: res.data.full_name || "Utilisateur",
        email: res.data.email || email,
      }
      setUser(loggedUser as any)
      localStorage.setItem('sma_user', JSON.stringify(loggedUser))
      localStorage.setItem('sma_role', String(res.data.role || ''))
      redirectByRole(String(res.data.role || ''))
    } catch (err: any) {
      // Pour la démo, si le backend est arrêté, on permet l'accès avec un compte fictif si les champs sont remplis
      const users = [
        { email: "samia@netinfo.tn", password: "Manager123", role: "chef_projet", prenom: "Samia", nom: "Chelbi", id: "manager1" },
        { email: "aziz@netinfo.tn", password: "TeamLead123", role: "team_lead", prenom: "Aziz", nom: "Benrejeb", id: "m1" },
        { email: "amine@netinfo.tn", password: "Dev123", role: "developpeur", prenom: "Mohamed Amine", nom: "Ben Ali", id: "m2" },
        { email: "yosr@netinfo.tn", password: "Dev123", role: "developpeur", prenom: "Yosr", nom: "Trabelsi", id: "m3" },
        { email: "hiba@netinfo.tn", password: "Dev123", role: "developpeur", prenom: "Hiba", nom: "Mansour", id: "m4" },
        { email: "tassnime@netinfo.tn", password: "Dev123", role: "developpeur", prenom: "Tassnime", nom: "Saidi", id: "m5" },
        { email: "manager@pfe.com", password: "Manager123", role: "chef_projet", prenom: "Samia", nom: "Chelbi", id: "manager1" },
        { email: "teamlead@pfe.com", password: "TeamLead123", role: "team_lead", prenom: "Aziz", nom: "Benrejeb", id: "m1" },
        { email: "dev@pfe.com", password: "Dev123", role: "developpeur", prenom: "Mohamed Amine", nom: "Ben Ali", id: "m2" },
        { email: "member@pfe.com", password: "Member123", role: "developpeur", prenom: "Yosr", nom: "Trabelsi", id: "m3" },
      ]

      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password)

      if (!user) {
        setError(err.response?.data?.detail || "Email ou mot de passe incorrect")
        return
      }

      const demoUser = {
        id: user.id,
        email: user.email,
        role: user.role,
        full_name: `${user.prenom} ${user.nom}`.trim(),
      }
      setToken("demo_token")
      setUser(demoUser as any)
      localStorage.setItem('sma_user', JSON.stringify(demoUser))
      localStorage.setItem('sma_role', user.role)
      redirectByRole(user.role)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#F8FAFC] p-4 font-sans relative overflow-hidden">
      {/* Dynamic Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] size-[600px] bg-cyan-100/40 rounded-full blur-[140px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] size-[600px] bg-indigo-100/30 rounded-full blur-[140px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full max-w-[500px] bg-white rounded-[4rem] p-16 shadow-2xl shadow-indigo-100 relative z-10 border border-white"
      >
        
        {/* Logo Section */}
        <div className="flex flex-col items-center mb-16">
           <div className="mb-8 transform scale-125">
              <NetinfoLogo />
           </div>
           <div className="text-center">
              <h1 className="text-3xl font-black text-[#0F172A] tracking-tight mb-2">SMA Platform</h1>
              <div className="flex items-center gap-3">
                 <div className="h-px w-8 bg-slate-100" />
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">ÉCOSYSTÈME MULTI-AGENT</p>
                 <div className="h-px w-8 bg-slate-100" />
              </div>
           </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-8">
          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-[11px] rounded-2xl border border-rose-100 bg-rose-50 px-6 py-4 text-rose-600 font-black text-center shadow-sm uppercase tracking-wider"
            >
              {error}
            </motion.div>
          )}
          
          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">ACCÈS PROFESSIONNEL</label>
            <div className="relative group">
              <Mail className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300 group-focus-within:text-[#06B6D4] transition-colors" />
              <input
                type="email"
                placeholder="votre.nom@netinfo.tn"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-16 pr-6 py-5 rounded-[1.8rem] border border-slate-100 bg-slate-50/30 focus:outline-none focus:ring-4 focus:ring-cyan-50 focus:border-[#06B6D4] focus:bg-white text-sm font-black text-[#0F172A] placeholder:text-slate-300 transition-all shadow-sm"
                required
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">CLÉ DE SÉCURITÉ</label>
            <div className="relative group">
              <Lock className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300 group-focus-within:text-[#06B6D4] transition-colors" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-16 pr-16 py-5 rounded-[1.8rem] border border-slate-100 bg-slate-50/30 focus:outline-none focus:ring-4 focus:ring-cyan-50 focus:border-[#06B6D4] focus:bg-white text-sm font-black text-[#0F172A] placeholder:text-slate-300 transition-all shadow-sm"
                required
              />
              <button
                type="button"
                className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-600 transition-colors"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <div className="pt-6">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#0F172A] text-white py-5 rounded-[2.2rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-slate-300 hover:bg-black hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-4 group"
            >
              {isLoading ? "AUTHENTIFICATION..." : (
                <>
                  DÉVERROUILLER L'ACCÈS <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform" />
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-12">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] text-center mb-6">Comptes de test</p>
          <div className="space-y-3">
            {testAccounts.map((acc) => (
              <div
                key={acc.email}
                className="flex items-center justify-between gap-4 bg-slate-50/60 border border-slate-100 rounded-[2rem] px-6 py-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-3">
                    <span
                      className="text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full text-white"
                      style={{ backgroundColor: acc.color }}
                    >
                      {acc.role}
                    </span>
                    <span className="text-[11px] font-black text-[#0F172A] truncate">{acc.email}</span>
                  </div>
                  <p className="text-[10px] font-bold text-slate-400 mt-2">Mot de passe: <span className="text-slate-600">{acc.password}</span></p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEmail(acc.email)
                    setPassword(acc.password)
                    setError("")
                  }}
                  className="shrink-0 px-5 py-3 rounded-2xl bg-white border border-slate-100 text-[10px] font-black uppercase tracking-widest text-[#06B6D4] hover:bg-cyan-50 hover:border-cyan-100 transition-all"
                >
                  Utiliser →
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Support Section */}
        <div className="mt-16 text-center">
          <div className="flex items-center justify-center gap-3 mb-6">
             <div className="size-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
             <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">SYSTÈME OPÉRATIONNEL</span>
          </div>
          <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.4em] mb-2 leading-none">
            SMA © 2026 — UNITÉ D'EXCELLENCE
          </p>
          <div className="flex items-center justify-center gap-1.5 text-[8px] font-black text-indigo-300 uppercase tracking-widest">
             <Zap size={10} className="fill-indigo-300" /> PROPULSÉ PAR L'INTELLIGENCE ARTIFICIELLE
          </div>
        </div>

      </motion.div>
    </div>
  )
}
