"use client"

import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Lightbulb, Rocket, Zap, CheckCircle2, 
  Search, Filter, Globe, Smartphone, 
  Film, Sparkles, ChevronRight, ArrowRight,
  TrendingUp, Layers, Box, Code2
} from "lucide-react"
import { Badge } from "@/components/ui/badge"

const CATEGORIES = [
  { id: "ia", name: "Intelligence Artificielle", icon: <Sparkles size={18} />, color: "border-teal-500", bg: "bg-teal-50", text: "text-teal-600" },
  { id: "web", name: "Web & SaaS", icon: <Globe size={18} />, color: "border-cyan-500", bg: "bg-cyan-50", text: "text-cyan-600" },
  { id: "mobile", name: "Mobile App", icon: <Smartphone size={18} />, color: "border-indigo-500", bg: "bg-indigo-50", text: "text-indigo-600" },
  { id: "3d", name: "3D & Cinema", icon: <Film size={18} />, color: "border-purple-500", bg: "bg-purple-50", text: "text-purple-600" },
]

const TECH_DATA: Record<string, any[]> = {
  ia: [
    {
      title: "Agentic Workflows using LangGraph",
      desc: "Implémentation de workflows autonomes basés sur des graphes pour des agents IA plus stables et capables de gérer des erreurs de manière cyclique.",
      adoption: 75,
      priority: "HAUTE",
      benefits: ["Stabilité accrue", "Mémoire long terme", "Multi-agent sync"],
      tag: "Vanguard"
    },
    {
      title: "RAG (Retrieval Augmented Generation)",
      desc: "Optimisation de la génération de texte avec des sources de données locales sécurisées pour éliminer les hallucinations.",
      adoption: 92,
      priority: "CRITIQUE",
      benefits: ["0 Hallucinations", "Sécurité Data", "Coûts réduits"],
      tag: "Mainstream"
    }
  ],
  "3d": [
    {
      title: "Unreal Engine 5.4 Nanite / Lumen",
      desc: "Utilisation du rendu photoréaliste en temps réel pour la production virtuelle chez NETINFO.",
      adoption: 85,
      priority: "HAUTE",
      benefits: ["Temps de rendu nul", "Réalisme extrême", "Fluidité créative"],
      tag: "Production"
    },
    {
      title: "MetaHuman Creator & Animator",
      desc: "Création de personnages digitaux haute fidélité avec capture de mouvement faciale IA.",
      adoption: 60,
      priority: "MOYENNE",
      benefits: ["Gain de temps 80%", "Fidélité visuelle", "Animation facile"],
      tag: "Innovation"
    }
  ],
  web: [
    {
      title: "Next.js 15 Partial Prerendering",
      desc: "Optimisation de la vitesse d'affichage en combinant le rendu statique et dynamique pour une performance optimale.",
      adoption: 45,
      priority: "HAUTE",
      benefits: ["SEO ultra performant", "Vitesse de chargement", "Expérience UX"],
      tag: "Beta"
    },
    {
      title: "TailwindCSS v4 Engine",
      desc: "Moteur de style ultra rapide basé sur Rust pour des interfaces plus légères et des builds instantanés.",
      adoption: 30,
      priority: "MOYENNE",
      benefits: ["Build rapide", "Fichiers légers", "Config zero JS"],
      tag: "Trend"
    }
  ],
  mobile: [
    {
      title: "React Native Snative Rendering",
      desc: "Nouvelle architecture de rendu pour des performances comparables au natif avec une flexibilité multiplateforme.",
      adoption: 55,
      priority: "HAUTE",
      benefits: ["60 FPS constants", "Partage code 90%", "UI Premium"],
      tag: "Expert"
    }
  ]
}

export default function VeilleTechPage() {
   const [activeTab, setActiveTab] = useState("ia")

   return (
      <div className="flex flex-col h-full space-y-10 pb-20">
         {/* Header */}
         <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
            <div className="flex items-center gap-6">
               <div className="size-16 rounded-[1.5rem] bg-[#06B6D4] flex items-center justify-center text-white shadow-xl shadow-cyan-100 transform -rotate-3">
                  <Lightbulb size={32} />
               </div>
               <div>
                  <h1 className="text-3xl font-black text-[#0F172A] tracking-tight">Veille Technologique</h1>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">SUPERVISION STRATÉGIQUE IA & INNOVATION</p>
               </div>
            </div>
            <div className="bg-white px-8 py-4 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-6">
               <div className="text-right border-r border-slate-100 pr-6">
                  <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest leading-none mb-1">Score Innovation</p>
                  <p className="text-2xl font-black text-[#06B6D4] leading-none">92%</p>
               </div>
               <div className="size-12 rounded-2xl bg-cyan-50 flex items-center justify-center text-cyan-600">
                  <TrendingUp size={24} />
               </div>
            </div>
         </header>

         {/* Filtering Tabs */}
         <div className="flex bg-slate-100/50 p-2 rounded-[2.5rem] border border-slate-100 w-fit mx-auto lg:mx-0">
            {CATEGORIES.map(cat => (
               <button
                 key={cat.id}
                 onClick={() => setActiveTab(cat.id)}
                 className={`flex items-center gap-3 px-8 py-3.5 rounded-[2rem] font-black text-xs tracking-widest transition-all
                   ${activeTab === cat.id 
                     ? "bg-white text-[#0F172A] shadow-xl shadow-slate-200/50" 
                     : "text-slate-400 hover:text-slate-600 hover:bg-white/40"
                   }`}
               >
                  {React.cloneElement(cat.icon as any, { size: 16 })}
                  <span className="uppercase">{cat.name}</span>
               </button>
            ))}
         </div>

         {/* Tech Grid */}
         <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
            <AnimatePresence mode="wait">
               {TECH_DATA[activeTab]?.map((tech, i) => (
                  <motion.div
                    key={`${activeTab}-${i}`}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3, delay: i * 0.1 }}
                  >
                    <InnovationCard tech={tech} cat={CATEGORIES.find(c => c.id === activeTab)} />
                  </motion.div>
               ))}
            </AnimatePresence>
         </div>
      </div>
   )
}

function InnovationCard({ tech, cat }: any) {
  return (
    <div className={`professional-card rounded-[3rem] border-t-8 ${cat.color} p-10 bg-white flex flex-col space-y-8 group hover:-translate-y-2 transition-all duration-500 shadow-xl shadow-slate-100/50`}>
        <div className="flex items-start justify-between">
           <div className="space-y-4">
              <div className={`flex items-center gap-3 ${cat.text} font-black text-[10px] tracking-[0.3em] uppercase`}>
                 {cat.icon}
                 <span>{cat.name}</span>
              </div>
              <h3 className="text-3xl font-black text-[#0F172A] leading-tight group-hover:text-[#06B6D4] transition-colors">{tech.title}</h3>
           </div>
           <Badge className={`bg-${tech.priority === 'CRITIQUE' ? 'rose' : 'cyan'}-100 text-${tech.priority === 'CRITIQUE' ? 'rose' : 'cyan'}-600 border-none font-black text-[10px] px-3 py-1 tracking-widest`}>
              {tech.priority}
           </Badge>
        </div>

        <p className="text-sm text-slate-500 leading-relaxed font-bold italic">
           "{tech.desc}"
        </p>

        {/* Adoption Progress */}
        <div className="space-y-4">
           <div className="flex items-end justify-between">
              <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest leading-none">Adoption NETINFO</p>
              <p className="text-2xl font-black text-[#0F172A] leading-none">{tech.adoption}%</p>
           </div>
           <div className="h-3 bg-slate-50 rounded-full border border-slate-100 overflow-hidden p-0.5 shadow-inner">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${tech.adoption}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className={`h-full ${tech.adoption > 80 ? 'bg-indigo-500' : 'bg-[#06B6D4]'} rounded-full`}
              />
           </div>
        </div>

        {/* Benefit Boxes */}
        <div className="space-y-4">
           <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest ml-1">VALEUR AJOUTÉE</p>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {tech.benefits.map((b: string) => (
                 <div key={b} className="bg-[#F8FAFC] border border-slate-100 rounded-2xl p-4 flex items-center gap-3 group-hover:bg-white transition-colors shadow-sm">
                    <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-tight">{b}</span>
                 </div>
              ))}
           </div>
        </div>

        {/* Action Button */}
        <div className="pt-8 flex items-center justify-between border-t border-slate-50">
           <div className="flex items-center gap-3">
              <div className="size-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">IA : {tech.tag}</span>
           </div>
           <button className="flex items-center gap-2 text-[11px] font-black text-[#06B6D4] uppercase tracking-widest hover:translate-x-3 transition-all duration-300">
              Rapport complet <ArrowRight size={18} />
           </button>
        </div>
    </div>
  )
}
