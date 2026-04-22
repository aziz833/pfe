"use client"

import React, { useState, useEffect, cloneElement, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Lightbulb, ShieldAlert, Code2, Calendar, FileText, 
  ArrowRight, ArrowLeft, Zap, Sparkles, Bot, LayoutGrid 
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useAppData } from "@/context/AppDataContext"

// --- Real Agent Components ---
import AgentInnovation from "@/components/ai/AgentInnovation"
import AgentCodeReview from "@/components/ai/AgentCodeReview"
import AgentPlanning from "@/components/ai/AgentPlanning"
import AgentRisque from "@/components/ai/AgentRisque"

function AgentAnalyse() {
  return (
    <div className="p-10 space-y-10">
       <div className="max-w-4xl mx-auto space-y-12">
          <div className="flex items-center gap-6">
             <div className="size-20 bg-emerald-500 rounded-[2rem] flex items-center justify-center text-white shadow-2xl shadow-emerald-500/20">
                <FileText size={40} />
             </div>
             <div>
                <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Cahier des Charges</h1>
                <p className="text-slate-500 font-bold mt-2 uppercase tracking-widest text-[10px]">Analyse automatique par Agent IA</p>
             </div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
             <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Objectifs Business</h3>
                <ul className="space-y-4">
                   {["Modernisation infrastructure SMA", "Optimisation des ressources IA", "Réduction des délais de déploiement"].map((obj, i) => (
                     <li key={i} className="flex items-center gap-2 text-sm font-bold text-slate-600">
                        <div className="size-1.5 rounded-full bg-emerald-500" /> {obj}
                     </li>
                   ))}
                </ul>
             </div>
             <div className="bg-emerald-50/50 p-8 rounded-[2.5rem] border border-emerald-100/50">
                <h3 className="text-[10px] font-black text-emerald-600/60 uppercase tracking-widest mb-6">Spécifications Techniques</h3>
                <ul className="space-y-3">
                   {["Authentification JWT sécurisée", "Orchestrateur LangGraph", "Dashboard Temps Réel", "Export PDF Automatique"].map((req, i) => (
                     <li key={i} className="flex items-center gap-2 text-xs font-black text-emerald-800 uppercase tracking-tight">
                        <Zap size={14} className="text-emerald-500" /> {req}
                     </li>
                   ))}
                </ul>
             </div>
          </div>
          <div className="mt-10 p-4 bg-slate-900 rounded-3xl text-white flex items-center justify-between group cursor-pointer hover:bg-black transition-colors">
            <span className="ml-4 font-black uppercase text-[10px] tracking-widest">Générer le cahier des charges complet</span>
            <div className="size-10 bg-white/10 rounded-full flex items-center justify-center group-hover:bg-emerald-500 transition-colors">
              <ArrowRight size={18} />
            </div>
          </div>
       </div>
    </div>
  )
}

function AIInsightsContent() {
  const [activeAgent, setActiveAgent] = useState<string | null>(null)
  const { appData } = useAppData()
  const searchParams = useSearchParams()

  useEffect(() => {
    const agentParam = searchParams.get("agent")
    if (agentParam) {
      setActiveAgent(agentParam)
    }
  }, [searchParams])

  const agents = [
    {
      id: "innovation",
      title: "Agent Innovation",
      icon: <Lightbulb size={32} />,
      emoji: "💡",
      description: "Découvrez les dernières technologies et tendances adaptées à NETINFO.",
      status: "En veille active",
      color: "border-teal-500",
      iconBg: "bg-teal-50",
      iconColor: "text-teal-600",
      component: <AgentInnovation />
    },
    {
      id: "risque",
      title: "Agent Risque",
      icon: <ShieldAlert size={32} />,
      emoji: "⚠️",
      description: "Détection prédictive des blocages et alertes critiques automatiques.",
      status: "Opérationnel",
      color: "border-rose-500",
      iconBg: "bg-rose-50",
      iconColor: "text-rose-600",
      component: <AgentRisque />
    },
    {
      id: "code-review",
      title: "Agent Code Review",
      icon: <Code2 size={32} />,
      emoji: "💻",
      description: "Analyse automatisée de la qualité et sécurité du code source.",
      status: "Analyse en direct",
      color: "border-blue-500",
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
      component: <AgentCodeReview />
    },
    {
      id: "planning",
      title: "Agent Planning",
      icon: <Calendar size={32} />,
      emoji: "📅",
      description: "Optimisation intelligente des sprints et allocation des ressources.",
      status: "Stratégie active",
      color: "border-purple-500",
      iconBg: "bg-purple-50",
      iconColor: "text-purple-600",
      component: <AgentPlanning />
    },
    {
      id: "analyse",
      title: "Agent Analyse",
      icon: <FileText size={32} />,
      emoji: "📄",
      description: "Génération automatique des spécifications techniques et cahier des charges.",
      status: "Prêt à extraire",
      color: "border-emerald-500",
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      component: <AgentAnalyse />
    }
  ]

  if (!appData) return null;
  const activeAgentData = agents.find(a => a.id === activeAgent)

  return (
    <div className="flex flex-col h-full space-y-10 pb-20">
      <AnimatePresence mode="wait">
        {!activeAgent ? (
          <motion.div
            key="grid"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-12"
          >
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
               <div>
                  <h1 className="text-4xl font-black text-[#0F172A] tracking-tight">Intelligence IA</h1>
                  <p className="text-slate-400 font-bold mt-2 text-lg uppercase tracking-[0.2em] text-xs">VOS ASSISTANTS STRATÉGIQUES SMA</p>
               </div>
               <div className="flex -space-x-3">
                  {agents.map(a => (
                     <motion.div 
                        key={a.id} 
                        whileHover={{ scale: 1.2, zIndex: 10 }}
                        className={`size-12 rounded-full border-2 border-white ${a.iconBg} flex items-center justify-center shadow-lg cursor-help`}
                        title={a.title}
                     >
                        <span className="text-xl">{a.emoji}</span>
                     </motion.div>
                  ))}
               </div>
            </div>

            {/* Grid of Agent Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {agents.map((agent) => (
                <motion.div
                  key={agent.id}
                  whileHover={{ y: -10, transition: { type: "spring", stiffness: 300 } }}
                  className={`professional-card rounded-[2.5rem] p-10 bg-white border border-slate-100 flex flex-col justify-between group cursor-pointer min-h-[380px] shadow-xl hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500`}
                  onClick={() => setActiveAgent(agent.id)}
                >
                  <div className="space-y-8">
                    <div className="flex items-center justify-between">
                      <div className={`p-5 ${agent.iconBg} ${agent.iconColor} rounded-[1.5rem] shadow-sm border border-slate-50 group-hover:rotate-6 transition-transform duration-500`}>
                        {agent.icon}
                      </div>
                      <div className="flex items-center gap-2 px-4 py-1.5 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-50 font-black text-[9px] uppercase tracking-widest">
                        <div className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span>Connecté</span>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-2xl font-black text-[#0F172A] mb-3 tracking-tight group-hover:text-[#06B6D4] transition-colors">{agent.title}</h3>
                      <p className="text-sm text-slate-500 font-medium leading-relaxed">{agent.description}</p>
                    </div>

                    <div className="pt-2">
                       <Badge className="bg-slate-50 text-slate-400 border-none font-bold text-[9px] px-3 py-1 tracking-widest uppercase">
                         {agent.status}
                       </Badge>
                    </div>
                  </div>

                  <div className="mt-10 flex items-center justify-between border-t border-slate-50 pt-8">
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">IA : VERSION 4.0</span>
                    <button className="flex items-center gap-2 text-[#06B6D4] font-black uppercase text-xs tracking-widest group-hover:translate-x-3 transition-all duration-300">
                       LANCER L'ANALYSE <ArrowRight size={18} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="panel"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-8 flex flex-col h-full"
          >
            {/* Agent Detail View Header */}
            <div className="flex items-center justify-between bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden">
               <button 
                onClick={() => setActiveAgent(null)}
                className="flex items-center gap-2 px-8 py-3.5 bg-slate-900 text-white rounded-2xl text-[10px] font-bold uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-slate-200"
               >
                 <ArrowLeft size={16} /> Retour
               </button>
               <div className="flex items-center gap-6 pr-4">
                  <div className="text-right">
                    <h2 className="text-2xl font-black text-[#0F172A] tracking-tight">{activeAgentData?.title}</h2>
                    <div className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mt-1.5 flex items-center justify-end gap-2">
                      <div className="size-2 rounded-full bg-emerald-500 animate-ping" />
                      FLUX TEMPS RÉEL ACTIF
                    </div>
                  </div>
                  <div className={`p-4 ${activeAgentData?.iconBg || ''} ${activeAgentData?.iconColor || ''} rounded-2xl border border-slate-50 shadow-sm`}>
                    {activeAgentData?.icon && cloneElement(activeAgentData.icon as any, { size: 24 })}
                  </div>
               </div>
               <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#06B6D4] to-transparent opacity-30" />
            </div>

            {/* Component Wrapper */}
            <div className="bg-white rounded-[3.5rem] border border-slate-100 shadow-2xl shadow-slate-200/40 flex-1 overflow-hidden min-h-[700px] relative">
                <div className="h-full overflow-auto no-scrollbar pb-20">
                   <div className="p-8">
                     {activeAgentData?.component}
                   </div>
                </div>
                <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-white/80 backdrop-blur-md px-6 py-3 rounded-2xl border border-slate-100 shadow-xl">
                   <div className="size-2 rounded-full bg-emerald-500" />
                   <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Synchronisation avec le noyau SMA terminée</span>
                </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function AIInsightsPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full size-16 border-t-4 border-cyan-500"></div>
      </div>
    }>
      <AIInsightsContent />
    </Suspense>
  )
}
