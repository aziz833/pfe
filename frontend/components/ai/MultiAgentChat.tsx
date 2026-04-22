"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { 
  Zap, 
  Rocket, 
  ArrowRight, 
  Search, 
  ClipboardList, 
  ShieldAlert,
  Clock,
  CheckCircle2,
  Loader2
} from "lucide-react"

export default function MultiAgentChat() {
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const handleStartAnalysis = () => {
    setIsAnalyzing(true)
    setTimeout(() => setIsAnalyzing(false), 5000)
  }

  return (
    <div className="space-y-8 pb-10">
      {/* ── Header ── */}
      <div>
        <h1 className="text-3xl font-[900] text-slate-900 tracking-tight flex items-center gap-3">
          <Zap size={32} className="text-amber-500 fill-amber-500" />
          Orchestrateur IA
        </h1>
        <p className="text-slate-500 font-bold mt-1 text-lg">Lancez une analyse complète de votre projet en un clic</p>
      </div>

      {/* ── Main Action Card ── */}
      <div className="bg-gradient-to-br from-teal-500 to-teal-600 rounded-[3rem] p-10 text-white shadow-2xl shadow-teal-500/30 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20 group-hover:scale-110 transition-transform duration-700 pointer-events-none" />
        
        <div className="relative z-10 max-w-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-2xl shadow-inner">🚀</div>
            <h2 className="text-2xl font-[900] uppercase tracking-wider">Analyse Complète du Projet</h2>
          </div>
          
          <p className="text-teal-50 font-medium text-lg mb-10 leading-relaxed opacity-90">
            L&apos;Orchestrateur coordonne automatiquement tous les agents IA (Risque, Innovation, Planning) pour analyser votre projet sous tous les angles et générer un rapport stratégique.
          </p>

          <button 
            onClick={handleStartAnalysis}
            disabled={isAnalyzing}
            className="w-full py-5 bg-white text-teal-600 rounded-[2rem] font-[900] text-xl uppercase tracking-widest shadow-xl hover:shadow-2xl hover:-translate-y-1 active:translate-y-0 transition-all flex items-center justify-center gap-4 group"
          >
            {isAnalyzing ? (
              <>
                <Loader2 size={24} className="animate-spin" />
                Analyse en cours...
              </>
            ) : (
              <>
                Lancer l&apos;analyse complète
                <ArrowRight size={24} className="group-hover:translate-x-2 transition-transform" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* ── How it works ── */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-sm">
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-8 text-center">Processus d&apos;orchestration</h3>
        
        <div className="flex flex-col md:flex-row items-center justify-center gap-6">
          <div className="flex flex-col items-center text-center max-w-[200px]">
            <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center mb-4 shadow-sm border border-blue-100 ring-4 ring-blue-50/50">
              <Search size={28} />
            </div>
            <h4 className="font-black text-slate-800 text-sm mb-1 uppercase tracking-tight">Step 1 — Analyse</h4>
            <p className="text-[11px] text-slate-500 font-bold leading-relaxed">Agent Analyse extrait les requirements</p>
          </div>

          <ArrowRight className="text-slate-200 hidden md:block" size={32} />

          <div className="flex flex-col items-center text-center max-w-[200px]">
            <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-2xl flex items-center justify-center mb-4 shadow-sm border border-emerald-100 ring-4 ring-emerald-50/50">
              <ClipboardList size={28} />
            </div>
            <h4 className="font-black text-slate-800 text-sm mb-1 uppercase tracking-tight">Step 2 — Planning</h4>
            <p className="text-[11px] text-slate-500 font-bold leading-relaxed">Agent Planning génère les sprints</p>
          </div>

          <ArrowRight className="text-slate-200 hidden md:block" size={32} />

          <div className="flex flex-col items-center text-center max-w-[200px]">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mb-4 shadow-sm border border-red-100 ring-4 ring-red-50/50">
              <ShieldAlert size={28} />
            </div>
            <h4 className="font-black text-slate-800 text-sm mb-1 uppercase tracking-tight">Step 3 — Risque</h4>
            <p className="text-[11px] text-slate-500 font-bold leading-relaxed">Agent Risque détecte les anomalies</p>
          </div>
        </div>
      </div>

      {/* ── Recent Analyses ── */}
      <div>
        <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-6 flex items-center gap-2">
          <Clock size={16} className="text-slate-400" />
          Analyses Récentes
        </h3>
        
        <div className="space-y-3">
          {[
            { project: "Système Multi-Agent SMA", date: "Il y a 2 heures", status: "Terminé" },
            { project: "Application Mobile RH", date: "Hier à 14:30", status: "Terminé" },
            { project: "Plateforme E-commerce", date: "12 Avril 2026", status: "Terminé" }
          ].map((item, i) => (
            <div key={i} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all flex items-center justify-between group">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-teal-500 transition-colors">
                  <CheckCircle2 size={20} />
                </div>
                <div>
                  <h4 className="font-black text-slate-800 text-sm">{item.project}</h4>
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest">{item.date}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase rounded-lg border border-emerald-100">
                  {item.status}
                </span>
                <button className="p-2 text-slate-400 hover:text-teal-600 transition-colors">
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
