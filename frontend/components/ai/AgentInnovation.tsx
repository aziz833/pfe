"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useAppData } from "@/context/AppDataContext"
import { 
  Lightbulb, Sparkles, 
  ArrowRight, Bot, 
  Palette, Gamepad2, Video, Building2, Globe,
  Search, Filter, ExternalLink, Zap, TrendingUp,
  Cpu, Rocket, Layers, CheckCircle2
} from "lucide-react"
import { Badge } from "@/components/ui/badge"

type DomainKey = "design" | "jeux" | "animation" | "architecture" | "web_vr" | "ia"

type TechItem = {
  nom: string
  categorie: string
  categorieColor: string
  emoji: string
  description: string
  avantage: string
  adoption: "emergent" | "croissant" | "mature"
  adoptionPct: number
  priorite: "HAUTE" | "MOYENNE" | "FAIBLE"
  lien: string
  nouveaute: string
}

const NETINFO_INNOVATIONS: Record<DomainKey, {label: string, icon: any, techs: TechItem[]}> = {
  "design": {
    label: "Design & Infographie",
    icon: Palette,
    techs: [
      {
        nom: "Adobe Firefly 2026",
        categorie: "IA Design",
        categorieColor: "#ED1C24",
        emoji: "🎨",
        description: "Intégration poussée de l'IA générative dans Photoshop et Illustrator.",
        avantage: "Génération de vecteurs et textures ultra-réalistes.",
        adoption: "mature",
        adoptionPct: 100,
        priorite: "HAUTE",
        lien: "https://www.adobe.com/firefly",
        nouveaute: "Génération de layouts complets par IA."
      },
      {
        nom: "Canva Magic Studio",
        categorie: "Design Web",
        categorieColor: "#00C4CC",
        emoji: "✨",
        description: "Outils de design accessibles avec IA intégrée.",
        avantage: "Création rapide de contenus réseaux sociaux.",
        adoption: "mature",
        adoptionPct: 95,
        priorite: "MOYENNE",
        lien: "https://www.canva.com",
        nouveaute: "Auto-rebranding intelligent de tous les visuels."
      }
    ]
  },
  "jeux": {
    label: "Jeux Vidéo",
    icon: Gamepad2,
    techs: [
      {
        nom: "Unity 6",
        categorie: "Game Engine",
        categorieColor: "#000000",
        emoji: "🎮",
        description: "Nouvelle version optimisée pour le multiplateforme et le mobile.",
        avantage: "Performance accrue sur mobile et web.",
        adoption: "mature",
        adoptionPct: 100,
        priorite: "HAUTE",
        lien: "https://unity.com",
        nouveaute: "Sentis IA pour l'intégration de modèles ML in-game."
      }
    ]
  },
  "animation": {
    label: "Animation 2D/3D",
    icon: Video,
    techs: [
      {
        nom: "Blender 4.2 LTS",
        categorie: "3D Animation",
        categorieColor: "#E87D0D",
        emoji: "🧱",
        description: "Standard de l'animation 3D avec nouveau moteur Eevee.",
        avantage: "Tout-en-un gratuit pour modélisation et animation.",
        adoption: "mature",
        adoptionPct: 100,
        priorite: "HAUTE",
        lien: "https://blender.org",
        nouveaute: "Extensions natives et rendu temps réel bluffant."
      }
    ]
  },
  "architecture": {
    label: "Architecture 3D",
    icon: Building2,
    techs: [
      {
        nom: "Archicad 27",
        categorie: "BIM",
        categorieColor: "#000000",
        emoji: "🏛️",
        description: "Logiciel BIM professionnel pour la conception architecturale.",
        avantage: "Gestion complète du cycle de vie du bâtiment.",
        adoption: "mature",
        adoptionPct: 100,
        priorite: "HAUTE",
        lien: "https://graphisoft.com/archicad",
        nouveaute: "Intégration directe de solutions de design IA."
      }
    ]
  },
  "web_vr": {
    label: "Web & VR/AR",
    icon: Globe,
    techs: [
      {
        nom: "Next.js 15",
        categorie: "Web Framework",
        categorieColor: "#000000",
        emoji: "⚛️",
        description: "Framework React leader pour le web moderne.",
        avantage: "Performance et SEO optimisés nativement.",
        adoption: "mature",
        adoptionPct: 100,
        priorite: "HAUTE",
        lien: "https://nextjs.org",
        nouveaute: "Turbopack stable pour des builds instantanés."
      }
    ]
  },
  "ia": {
    label: "IA & Agents",
    icon: Bot,
    techs: [
      {
        nom: "LangGraph",
        categorie: "AI Agents",
        categorieColor: "#8B5CF6",
        emoji: "🧠",
        description: "Orchestration d'agents IA avec état et mémoire.",
        avantage: "Systèmes IA complexes et fiables.",
        adoption: "croissant",
        adoptionPct: 85,
        priorite: "HAUTE",
        lien: "https://langchain-ai.github.io/langgraph",
        nouveaute: "Persistence d'état multicouche et débogage visuel."
      }
    ]
  }
}

function TechCard({ tech, index }: { tech: TechItem; index: number }) {
  const adoptionColors = {
    emergent: { bar: "bg-purple-500", label: "Émergent", text: "text-purple-500" },
    croissant: { bar: "bg-[#06B6D4]", label: "En forte croissance", text: "text-[#06B6D4]" },
    mature: { bar: "bg-emerald-500", label: "Standard industrie", text: "text-emerald-500" }
  }
  const adoption = adoptionColors[tech.adoption]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden group hover:shadow-2xl hover:shadow-cyan-100/50 hover:-translate-y-2 transition-all duration-500 flex flex-col"
    >
      <div className="h-12 px-6 flex items-center justify-between" style={{ backgroundColor: tech.categorieColor + '10' }}>
        <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: tech.categorieColor }}>{tech.categorie}</span>
        <Badge className={`bg-${tech.priorite === 'HAUTE' ? 'rose' : 'blue'}-50 text-${tech.priorite === 'HAUTE' ? 'rose' : 'blue'}-500 border-none text-[8px] font-black`}>{tech.priorite}</Badge>
      </div>
      <div className="p-8 flex-1 flex flex-col">
        <div className="flex items-center gap-4 mb-6">
          <div className="size-14 rounded-2xl bg-slate-50 flex items-center justify-center text-3xl shadow-inner group-hover:scale-110 transition-transform duration-500">
             {tech.emoji}
          </div>
          <div>
             <h3 className="text-xl font-black text-[#0F172A]">{tech.nom}</h3>
             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">NETINFO Innovation 2026</p>
          </div>
        </div>
        
        <p className="text-sm text-slate-500 leading-relaxed font-medium mb-6">{tech.description}</p>
        
        <div className="bg-amber-50/50 p-4 rounded-2xl mb-6 border border-amber-100/50">
          <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-1 flex items-center gap-2"><Zap size={12} /> Nouveauté :</p>
          <p className="text-xs font-bold text-slate-600">{tech.nouveaute}</p>
        </div>

        <div className="space-y-3 mb-8">
          <div className="flex justify-between items-end">
            <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Adoption</span>
            <span className={`text-[10px] font-black uppercase tracking-widest ${adoption.text}`}>{adoption.label}</span>
          </div>
          <div className="h-2 bg-slate-50 rounded-full overflow-hidden p-0.5 border border-slate-100">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${tech.adoptionPct}%` }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className={`h-full ${adoption.bar} rounded-full`} 
            />
          </div>
        </div>

        <button 
          onClick={() => window.open(tech.lien, '_blank')} 
          className="w-full py-4 bg-slate-50 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-[#06B6D4] hover:text-white hover:shadow-lg hover:shadow-cyan-200 transition-all flex items-center justify-center gap-2 mt-auto"
        >
          <ExternalLink size={14} /> Consulter la documentation
        </button>
      </div>
    </motion.div>
  )
}

export default function AgentInnovation() {
  const { appData } = useAppData()
  const [activeDomain, setActiveDomain] = useState<DomainKey>("web_vr")

  const recommendations = appData.projets.length > 0 ? appData.projets.map(p => {
    if (p.domaine.includes('IA')) return "Optimisez vos agents avec LangGraph pour une meilleure fiabilité."
    if (p.domaine.includes('Web')) return "Le passage à Next.js 15 est recommandé pour vos performances SEO."
    if (p.domaine.includes('3D') || p.domaine.includes('Architecture')) return "Explorez les nouveaux shaders de Blender 4.2 pour vos rendus."
    return null
  }).filter(Boolean).slice(0, 2) : ["Aucun projet actif détecté. Explorez les tendances globales."]

  return (
    <div className="p-8 space-y-12 bg-slate-50/30 pb-20 max-w-[1600px] mx-auto">
      
      {/* Hero Header */}
      <div className="relative bg-[#0F172A] rounded-[3.5rem] p-12 overflow-hidden shadow-2xl shadow-slate-200">
         {/* Background Orbs */}
         <div className="absolute top-0 right-0 w-96 h-96 bg-[#06B6D4] opacity-10 blur-[100px] -translate-y-1/2 translate-x-1/2" />
         <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-600 opacity-10 blur-[100px] translate-y-1/2 -translate-x-1/2" />
         
         <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-12">
            <div className="space-y-6 max-w-2xl">
               <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full border border-white/10 text-[#06B6D4]">
                  <Sparkles size={16} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Innovation & Veille Stratégique</span>
               </div>
               <h1 className="text-5xl font-black text-white leading-tight">
                  Façonnez l'avenir du <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#06B6D4] to-indigo-400">Digital Training</span>
               </h1>
               <p className="text-slate-400 text-lg font-medium leading-relaxed">
                  Identifiez les technologies émergentes et intégrez-les dans vos cursus académiques chez NETINFO Nabeul.
               </p>
            </div>

            <div className="bg-white/5 backdrop-blur-xl rounded-[2.5rem] p-8 border border-white/10 min-w-[320px]">
               <div className="flex items-center gap-4 mb-6">
                  <div className="size-12 rounded-2xl bg-[#06B6D4] flex items-center justify-center text-white shadow-lg shadow-cyan-500/20">
                     <Lightbulb size={24} />
                  </div>
                  <div>
                     <p className="text-white font-black">Recommandé pour vous</p>
                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Basé sur vos {appData.projets.length} projets</p>
                  </div>
               </div>
               <div className="space-y-4">
                  {recommendations.map((rec, i) => (
                    <div key={i} className="flex gap-3 text-sm text-slate-300 group cursor-pointer hover:text-white transition-colors">
                       <ArrowRight size={16} className="text-[#06B6D4] shrink-0 mt-0.5 group-hover:translate-x-1 transition-transform" />
                       <p className="font-medium leading-snug">{rec}</p>
                    </div>
                  ))}
               </div>
            </div>
         </div>
      </div>

      {/* Domain Navigation */}
      <div className="flex flex-wrap justify-center gap-3">
        {(Object.keys(NETINFO_INNOVATIONS) as DomainKey[]).map((key) => {
          const domain = NETINFO_INNOVATIONS[key]
          const Icon = domain.icon
          const isActive = activeDomain === key
          return (
            <button 
              key={key} 
              onClick={() => setActiveDomain(key)} 
              className={`flex items-center gap-3 px-8 py-5 rounded-3xl font-black text-xs uppercase tracking-widest transition-all duration-300
                ${isActive 
                  ? "bg-[#06B6D4] text-white shadow-xl shadow-cyan-100 scale-105" 
                  : "bg-white text-slate-400 hover:text-slate-600 hover:bg-white/80"
                }`}
            >
              <Icon size={18} /> {domain.label}
            </button>
          )
        })}
      </div>

      {/* Innovation Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        <AnimatePresence mode="wait">
          {NETINFO_INNOVATIONS[activeDomain].techs.map((tech, i) => (
            <TechCard key={tech.nom} tech={tech} index={i} />
          ))}
        </AnimatePresence>
      </div>

      {/* Resources & News Footer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
         <div className="lg:col-span-8 bg-white rounded-[3rem] p-10 border border-slate-100 shadow-sm flex flex-col md:flex-row gap-10">
            <div className="flex-1 space-y-6">
               <h3 className="text-xl font-black text-[#0F172A] flex items-center gap-3">
                 <Rocket className="text-orange-500" /> Événements & Meetups
               </h3>
               <div className="space-y-4">
                  {[
                    { title: "NETINFO AI Summit 2026", date: "15 Juin", type: "Conférence" },
                    { title: "Atelier Next.js 15 Deep Dive", date: "22 Juin", type: "Workshop" }
                  ].map((evt, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group cursor-pointer hover:bg-white hover:shadow-md transition-all">
                       <div>
                          <p className="text-sm font-black text-[#0F172A]">{evt.title}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{evt.type}</p>
                       </div>
                       <div className="text-right">
                          <p className="text-xs font-black text-[#06B6D4]">{evt.date}</p>
                       </div>
                    </div>
                  ))}
               </div>
            </div>
            <div className="w-px bg-slate-100 hidden md:block" />
            <div className="flex-1 space-y-6">
               <h3 className="text-xl font-black text-[#0F172A] flex items-center gap-3">
                 <Layers className="text-[#06B6D4]" /> Ressources Veille
               </h3>
               <div className="space-y-4">
                  {[
                    { title: "Rapport Gartner 2026 IA", size: "4.2 MB" },
                    { title: "Checklist Migration Web v4", size: "1.1 MB" }
                  ].map((res, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group cursor-pointer hover:bg-white hover:shadow-md transition-all">
                       <div className="flex items-center gap-3">
                          <div className="size-8 rounded-lg bg-white flex items-center justify-center text-slate-400 group-hover:text-[#06B6D4] transition-colors"><Cpu size={16} /></div>
                          <p className="text-sm font-black text-[#0F172A]">{res.title}</p>
                       </div>
                       <p className="text-[9px] font-black text-slate-300">{res.size}</p>
                    </div>
                  ))}
               </div>
            </div>
         </div>

         <div className="lg:col-span-4 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-[3rem] p-10 text-white relative overflow-hidden flex flex-col justify-between shadow-2xl shadow-indigo-100">
            <div className="absolute top-0 right-0 p-8 opacity-10">
               <TrendingUp size={140} />
            </div>
            <div className="relative">
               <div className="size-14 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center mb-6">
                  <CheckCircle2 size={30} />
               </div>
               <h3 className="text-2xl font-black mb-2">Prêt pour l'innovation ?</h3>
               <p className="text-sm font-medium text-indigo-100 leading-relaxed">
                  Votre score d'adoption technologique actuel est supérieur à la moyenne de l'industrie.
               </p>
            </div>
            <div className="relative pt-8">
               <div className="flex justify-between items-end mb-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-indigo-200">Indice Innovation</span>
                  <span className="text-2xl font-black">92%</span>
               </div>
               <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: "92%" }} className="h-full bg-white rounded-full" />
               </div>
            </div>
         </div>
      </div>
    </div>
  )
}
