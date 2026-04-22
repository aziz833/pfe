"use client"

import { useState, useEffect } from "react"
import axios from "axios"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Calendar, Loader2, Sparkles, ChevronDown, ChevronUp, 
  Users, LayoutGrid, ListChecks, Activity, Flag, 
  ArrowRight, History, Plus, AlertCircle, FileText,
  Clock, CheckCircle2, MoreHorizontal, User,
  BarChart3, GanttChart, Zap
} from "lucide-react"
import { useAuthStore } from "@/lib/store"
import { useAppData, type Projet, type Membre } from "@/context/AppDataContext"

// --- Types ---
interface Project {
  id: string
  name: string
  description?: string
}

interface TeamMember {
  id: string
  full_name: string
  role: string
  skills?: string[]
}

interface Task {
  title: string
  description: string
  assignee: string
  priority: "High" | "Medium" | "Low"
  estimate: string
}

interface Sprint {
  name: string
  duration: string
  goal: string
  tasks: Task[]
}

interface PlanningResult {
  summary: {
    total_duration: string
    total_sprints: number
    team_size: number
    complexity_score: string
  }
  sprints: Sprint[]
  backlog: Task[]
  team_load: Array<{ name: string, allocation: number, tasks_count: number }>
  milestones: Array<{ name: string, date: string, type: string }>
  critical_path: string[]
}

export default function AgentPlanning() {
  const [activeView, setActiveView] = useState<"create" | "history">("create")
  const { appData } = useAppData()
  const [selectedProjectId, setSelectedProjectId] = useState("")
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([])
  const [deadline, setDeadline] = useState("")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<PlanningResult | null>(null)
  const [expandedSprint, setExpandedSprint] = useState<number | null>(0)
  
  const { token } = useAuthStore()

  // Update selected member IDs when project changes
  useEffect(() => {
    if (selectedProjectId) {
      const project = appData.projets.find(p => p.id === selectedProjectId)
      if (project) {
        setSelectedMemberIds(project.membres)
        setDeadline(project.deadline)
      }
    }
  }, [selectedProjectId, appData.projets])

  const calculateDate = (startDate: string, daysToAdd: number) => {
    const d = new Date(startDate)
    d.setDate(d.getDate() + daysToAdd)
    return d.toISOString().split('T')[0]
  }

  const getMemberById = (id: string) => appData.membres.find(m => m.id === id)

  const handleGenerate = async () => {
    if (!selectedProjectId) return
    setLoading(true)
    setResult(null)
    
    const project = appData.projets.find(p => p.id === selectedProjectId)
    if (!project) return

    const tasks = appData.taches.filter(t => t.projet_id === project.id)
    const selectedTeam = appData.membres.filter(m => selectedMemberIds.includes(m.id))
    
    const weeks = Math.ceil(
      (new Date(deadline || project.deadline).getTime() - new Date(project.dateDebut).getTime()) / (7 * 24 * 60 * 60 * 1000)
    )
    const nbSprints = Math.max(1, Math.ceil(weeks / 2))

    // Simuler le délai de réflexion IA
    setTimeout(() => {
      const sprints: Sprint[] = []
      for (let i = 0; i < nbSprints; i++) {
        const sprintTasks = tasks.slice(i * 2, (i + 1) * 2)
        sprints.push({
          name: `Sprint ${i + 1}: ${i === 0 ? 'Initialisation' : i === 1 ? 'Développement Core' : 'Finalisation'}`,
          duration: "2 Semaines",
          goal: i === 0 ? "Mise en place environnement" : "Implémentation fonctionnalités",
          tasks: sprintTasks.map(t => ({
            title: t.nom,
            description: t.description,
            assignee: getMemberById(t.assignee_id)?.nom || 'Non assigné',
            priority: (t.priorite.charAt(0).toUpperCase() + t.priorite.slice(1)) as any,
            estimate: `${t.estimation_jours}j`
          }))
        })
      }

      setResult({
        summary: {
          total_duration: `${weeks} Semaines`,
          total_sprints: nbSprints,
          team_size: selectedTeam.length,
          complexity_score: project.budget > 40000 ? "Élevée" : "Moyenne"
        },
        sprints,
        backlog: tasks.slice(nbSprints * 2).map(t => ({
          title: t.nom,
          description: t.description,
          assignee: "À définir",
          priority: "Medium",
          estimate: `${t.estimation_jours}j`
        })),
        team_load: selectedTeam.map(m => {
          const memberTasksCount = tasks.filter(t => t.assignee_id === m.id).length
          return {
            name: m.nom,
            allocation: Math.min(100, 20 + memberTasksCount * 25),
            tasks_count: memberTasksCount
          }
        }),
        milestones: [
          { name: "MVP", date: calculateDate(project.dateDebut, Math.floor(weeks * 7 * 0.4)), type: "Release" },
          { name: "Version Bêta", date: calculateDate(project.dateDebut, Math.floor(weeks * 7 * 0.7)), type: "QA" },
          { name: "Livraison", date: deadline || project.deadline, type: "Launch" }
        ],
        critical_path: ["Analyse Requirements", "Setup Architecture", "Développement Features", "Tests & Recette"]
      })
      setLoading(false)
    }, 2500)
  }

  const toggleMember = (id: string) => {
    setSelectedMemberIds(prev => prev.includes(id) ? prev.filter(mid => mid !== id) : [...prev, id])
  }

  return (
    <div className="space-y-8 max-w-[1400px] mx-auto pb-20">
      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-[1000] text-slate-900 tracking-tight flex items-center gap-3">
            <Calendar size={32} className="text-emerald-500 fill-emerald-500/10" />
            Agent Planning Pro
          </h1>
          <p className="text-slate-500 font-bold mt-1 text-lg">Générateur de planning agile piloté par l&apos;IA</p>
        </div>

        <div className="bg-slate-100/50 p-1.5 rounded-[1.5rem] border border-slate-200 flex gap-1">
          <button 
            onClick={() => setActiveView("create")}
            className={`px-6 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all
              ${activeView === "create" ? "bg-white text-emerald-600 shadow-sm border border-slate-100" : "text-slate-400 hover:text-slate-600"}`}
          >
            Créer un Planning
          </button>
          <button 
            onClick={() => setActiveView("history")}
            className={`px-6 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all
              ${activeView === "history" ? "bg-white text-emerald-600 shadow-sm border border-slate-100" : "text-slate-400 hover:text-slate-600"}`}
          >
            Historique
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeView === "create" ? (
          <motion.div key="create-view" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-8">
            
            {/* ── Configuration Form ── */}
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] p-10">
              <div className="grid lg:grid-cols-3 gap-10">
                
                {/* 1. Project Selection */}
                <div className="space-y-6">
                   <div className="flex items-center gap-2 mb-2">
                      <LayoutGrid size={18} className="text-emerald-500" />
                      <h3 className="text-[11px] font-[1000] text-slate-400 uppercase tracking-widest">1. Choisir le Projet</h3>
                   </div>
                   <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                      {appData.projets.map(p => (
                        <button
                          key={p.id}
                          onClick={() => setSelectedProjectId(p.id)}
                          className={`w-full text-left p-4 rounded-2xl border transition-all duration-300
                            ${selectedProjectId === p.id 
                              ? "bg-emerald-50 border-emerald-400 ring-2 ring-emerald-500/10" 
                              : "bg-white border-slate-100 hover:border-emerald-200"}`}
                        >
                          <div className="flex justify-between items-start mb-2">
                             <h4 className={`text-[13px] font-black ${selectedProjectId === p.id ? "text-emerald-700" : "text-slate-700"}`}>{p.nom}</h4>
                             <span className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase ${p.statut === 'en_cours' ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500'}`}>{p.statut}</span>
                          </div>
                          <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden mb-2">
                             <div className="h-full bg-emerald-500" style={{width: `${p.progression}%`}} />
                          </div>
                          <p className="text-[10px] text-slate-400 font-bold line-clamp-1 italic">{p.description}</p>
                        </button>
                      ))}
                   </div>
                </div>

                {/* 2. Team Selection */}
                <div className="space-y-6">
                   <div className="flex items-center gap-2 mb-2">
                      <Users size={18} className="text-emerald-500" />
                      <h3 className="text-[11px] font-[1000] text-slate-400 uppercase tracking-widest">2. Composition de l&apos;Équipe</h3>
                   </div>
                   <div className="grid grid-cols-1 gap-2.5 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                      {appData.membres.filter(m => {
                        const project = appData.projets.find(p => p.id === selectedProjectId)
                        return project ? project.membres.includes(m.id) : true
                      }).map(m => (
                        <button
                          key={m.id}
                          onClick={() => toggleMember(m.id)}
                          className={`flex items-center gap-3 p-3.5 rounded-2xl border transition-all
                            ${selectedMemberIds.includes(m.id) 
                              ? "bg-emerald-50 border-emerald-300" 
                              : "bg-slate-50/50 border-transparent hover:bg-slate-50"}`}
                        >
                           <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-[10px] text-white shadow-lg shadow-cyan-900/10`} style={{backgroundColor: m.couleur}}>
                              {m.initiales}
                           </div>
                           <div className="text-left">
                              <h4 className={`text-xs font-black ${selectedMemberIds.includes(m.id) ? "text-emerald-700" : "text-slate-700"}`}>{m.nom}</h4>
                              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">{m.role}</p>
                           </div>
                        </button>
                      ))}
                   </div>
                </div>

                {/* 3. Global Config & Actions */}
                <div className="space-y-8 flex flex-col justify-between">
                   <div className="space-y-6">
                      <div className="flex items-center gap-2">
                        <Flag size={18} className="text-emerald-500" />
                        <h3 className="text-[11px] font-[1000] text-slate-400 uppercase tracking-widest">3. Objectifs & Deadline</h3>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block">Date de livraison souhaitée</label>
                        <input 
                          type="date"
                          value={deadline}
                          onChange={(e) => setDeadline(e.target.value)}
                          className="w-full p-4 rounded-2xl border border-slate-100 bg-slate-50/50 font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:bg-white transition-all shadow-inner"
                        />
                      </div>
                      <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex gap-3 italic text-[11px] text-emerald-700 font-bold leading-relaxed">
                        <Sparkles size={16} className="shrink-0" />
                        L&apos;IA analysera les compétences de chaque membre pour optimiser l&apos;affectation des tâches.
                      </div>
                   </div>

                   <button
                    onClick={handleGenerate}
                    disabled={loading || !selectedProjectId}
                    className="w-full py-5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-[2rem] font-[1000] text-lg uppercase tracking-[0.15em] shadow-xl shadow-emerald-500/20 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3"
                   >
                     {loading ? (
                        <Loader2 className="animate-spin" size={24} />
                     ) : (
                        <Zap size={24} />
                     )}
                     <span>Générer le Planning</span>
                   </button>
                </div>

              </div>
            </div>

            {/* ── Results Area ── */}
            <AnimatePresence mode="wait">
              {loading ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-20 text-center">
                   <div className="relative">
                      <Loader2 size={64} className="animate-spin text-emerald-500 mb-6" />
                      <div className="absolute inset-0 flex items-center justify-center text-emerald-500">
                        <Calendar size={24} />
                      </div>
                   </div>
                   <h2 className="text-xl font-[1000] text-slate-800">Orchestration en cours...</h2>
                   <p className="text-slate-400 font-bold mt-2 italic">Calcul des dépendances et équilibrage de charge de l&apos;équipe</p>
                </motion.div>
              ) : result ? (
                <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="space-y-12 pb-20">
                  
                  {/* 1. Stats Bar */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                     {[
                       { label: "Durée Totale", value: result.summary.total_duration, icon: Clock, color: "text-blue-500", bg: "bg-blue-50" },
                       { label: "Nombre de Sprints", value: result.summary.total_sprints, icon: LayoutGrid, color: "text-purple-500", bg: "bg-purple-50" },
                       { label: "Effectif", value: `${result.summary.team_size} Membres`, icon: Users, color: "text-emerald-500", bg: "bg-emerald-50" },
                       { label: "Complexité", value: result.summary.complexity_score, icon: Activity, color: "text-amber-500", bg: "bg-amber-50" }
                     ].map((stat, i) => (
                       <div key={i} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col items-center text-center group">
                          <div className={`w-12 h-12 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center mb-4 transition-transform group-hover:scale-110`}>
                             <stat.icon size={24} />
                          </div>
                          <h5 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">{stat.label}</h5>
                          <p className="text-lg font-[1000] text-slate-800 tracking-tight">{stat.value}</p>
                       </div>
                     ))}
                  </div>

                  {/* 2. Sprints & Detailed Content */}
                  <div className="grid lg:grid-cols-12 gap-10">
                    
                    {/* Left: Sprints Catalog */}
                    <div className="lg:col-span-8 space-y-6">
                       <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-3 ml-2">
                          <GanttChart size={16} className="text-emerald-500" /> Sprints & Livrables
                       </h3>
                       <div className="space-y-4">
                          {result.sprints.map((sprint, i) => (
                            <div key={i} className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden transition-all hover:shadow-xl hover:border-emerald-200">
                               <button 
                                onClick={() => setExpandedSprint(expandedSprint === i ? null : i)}
                                className="w-full p-6 flex items-center justify-between text-left"
                               >
                                  <div className="flex items-center gap-4">
                                     <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center font-black text-sm">{i+1}</div>
                                     <div>
                                        <h4 className="font-black text-slate-800 text-base">{sprint.name}</h4>
                                        <div className="flex items-center gap-3 mt-1">
                                           <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1">
                                              <Clock size={10} /> {sprint.duration}
                                           </span>
                                           <span className="text-[10px] font-black uppercase text-emerald-500 tracking-widest border border-emerald-100 px-2 rounded-full bg-emerald-50">
                                              Objectif: {sprint.goal}
                                           </span>
                                        </div>
                                     </div>
                                  </div>
                                  <div className="p-2 rounded-full bg-slate-50 text-slate-300">
                                     {expandedSprint === i ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                  </div>
                               </button>

                               <AnimatePresence>
                                  {expandedSprint === i && (
                                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden bg-slate-50/30 border-t border-slate-50">
                                       <div className="p-6 pt-2 space-y-3">
                                          {sprint.tasks.map((task, ti) => (
                                            <div key={ti} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between group">
                                               <div className="flex items-center gap-4">
                                                  <div className={`w-2 h-2 rounded-full ${task.priority === 'High' ? 'bg-red-500 animate-pulse' : 'bg-slate-300'}`} />
                                                  <div className="max-w-[300px]">
                                                     <h5 className="font-black text-slate-800 text-sm mb-0.5">{task.title}</h5>
                                                     <p className="text-[11px] text-slate-400 font-bold italic line-clamp-1">{task.description}</p>
                                                  </div>
                                               </div>
                                               <div className="flex items-center gap-6">
                                                  <div className="text-right">
                                                     <p className="text-[10px] font-black text-slate-800 flex items-center justify-end gap-1.5 uppercase">
                                                       <User size={10} className="text-slate-400" /> {task.assignee}
                                                     </p>
                                                     <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{task.estimate}</span>
                                                  </div>
                                                  <button className="p-2 text-slate-200 hover:text-emerald-500 transition-colors">
                                                     <MoreHorizontal size={18} />
                                                  </button>
                                               </div>
                                            </div>
                                          ))}
                                          <button className="w-full py-4 border-2 border-dashed border-slate-200 rounded-2xl text-[11px] font-black uppercase tracking-widest text-slate-400 hover:bg-white hover:border-emerald-300 hover:text-emerald-500 transition-all flex items-center justify-center gap-2">
                                             <Plus size={14} /> Ajouter une tâche à ce sprint
                                          </button>
                                       </div>
                                    </motion.div>
                                  )}
                               </AnimatePresence>
                            </div>
                          ))}
                       </div>
                    </div>

                    {/* Right: Team Load & Critical Path */}
                    <div className="lg:col-span-4 space-y-8">
                       
                       {/* Team Distribution */}
                       <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-sm">
                          <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-8 flex items-center gap-2">
                             <Users size={16} className="text-indigo-500" /> Charge de l&apos;Équipe
                          </h3>
                          <div className="space-y-6">
                             {result.team_load.map((tm, i) => (
                               <div key={i} className="space-y-2.5">
                                  <div className="flex justify-between items-end px-1">
                                     <div>
                                        <h4 className="text-sm font-[1000] text-slate-800 leading-none mb-1">{tm.name}</h4>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{tm.tasks_count} tâches assignées</span>
                                     </div>
                                     <span className={`text-xs font-black ${tm.allocation > 90 ? 'text-red-500' : 'text-emerald-500'}`}>{tm.allocation}%</span>
                                  </div>
                                  <div className="h-2 w-full bg-slate-50 rounded-full overflow-hidden border border-slate-100/50 p-0.5 shadow-inner">
                                     <motion.div 
                                      initial={{ width: 0 }} animate={{ width: `${tm.allocation}%` }}
                                      className={`h-full rounded-full ${tm.allocation > 90 ? 'bg-red-500' : 'bg-emerald-500'}`} 
                                     />
                                  </div>
                               </div>
                             ))}
                          </div>
                          <div className="mt-8 pt-6 border-t border-slate-50">
                             <p className="text-[10px] text-slate-400 font-bold italic text-center">
                                Charge équilibrée sur la base de 35h/semaine par membre.
                             </p>
                          </div>
                       </div>

                       {/* Critical Path */}
                       <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-xl relative overflow-hidden">
                          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl -mr-10 -mt-10" />
                          <h3 className="text-[11px] font-[1000] text-emerald-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                             <Activity size={16} /> Chemin Critique (IA)
                          </h3>
                          <div className="space-y-4 relative">
                             {result.critical_path.map((path, i) => (
                               <div key={i} className="flex items-center gap-4 group">
                                  <div className="flex flex-col items-center gap-1 shrink-0">
                                     <div className="w-5 h-5 rounded-full border-2 border-emerald-500 flex items-center justify-center text-[8px] font-black text-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]">
                                        {i+1}
                                     </div>
                                     {i < result.critical_path.length - 1 && <div className="w-0.5 h-6 bg-emerald-500/20" />}
                                  </div>
                                  <span className="text-sm font-black tracking-tight">{path}</span>
                               </div>
                             ))}
                          </div>
                       </div>

                    </div>

                  </div>

                  {/* 3. Milestones Timeline */}
                  <div className="bg-white rounded-[3rem] border border-slate-100 p-10 shadow-sm mt-10">
                     <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-10 flex items-center gap-3 ml-2">
                        <Flag size={16} className="text-red-500" /> Jalons Majeurs (Milestones)
                     </h3>
                     <div className="relative flex justify-between items-start gap-4">
                        <div className="absolute left-0 right-0 top-[26px] h-0.5 bg-slate-100 z-0" />
                        {result.milestones.map((m, i) => (
                           <div key={i} className="relative z-10 flex flex-col items-center text-center flex-1 group">
                              <div className="w-14 h-14 bg-white border-4 border-slate-50 rounded-2xl shadow-sm flex items-center justify-center text-xl mb-4 group-hover:scale-110 group-hover:border-emerald-100 transition-all duration-300">
                                 {m.type === 'Release' ? '🚀' : m.type === 'QA' ? '🔍' : '🏗️'}
                              </div>
                              <h4 className="text-sm font-black text-slate-800 mb-1">{m.name}</h4>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{m.date}</p>
                           </div>
                        ))}
                     </div>
                  </div>

                  {/* 4. Action Bar */}
                  <div className="flex flex-col md:flex-row gap-4 justify-between items-center py-10 border-t border-slate-100">
                     <div className="flex items-center gap-3">
                        <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl shadow-inner border border-emerald-100">
                           <AlertCircle size={20} />
                        </div>
                        <p className="text-xs text-slate-500 font-bold leading-relaxed max-w-[300px]">
                           Le planning est estimé avec un indice de confiance de <span className="text-emerald-600 font-black">92%</span>.
                        </p>
                     </div>
                     <div className="flex gap-4">
                        <button className="px-8 py-4 bg-white border-2 border-slate-100 rounded-2xl font-black text-xs uppercase tracking-widest text-slate-600 hover:bg-slate-50 transition-all">
                           Exporter PDF
                        </button>
                        <button className="px-8 py-4 bg-emerald-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-500/20 hover:bg-emerald-600 transition-all flex items-center gap-3">
                           Confirmer & Appliquer au Projet <ArrowRight size={16} />
                        </button>
                     </div>
                  </div>

                </motion.div>
              ) : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-20 text-center bg-slate-50/50 rounded-[3rem] border-2 border-dashed border-slate-200">
                   <div className="w-20 h-20 bg-white rounded-3xl shadow-sm border border-slate-100 flex items-center justify-center mx-auto mb-6">
                      <ListChecks size={32} className="text-slate-300" />
                   </div>
                   <h3 className="text-lg font-black text-slate-600">Prêt à orchestrer ?</h3>
                   <p className="text-slate-400 font-bold text-sm max-w-[400px] mx-auto mt-2 leading-relaxed">
                     Configurez votre projet et votre équipe à gauche, puis laissez l&apos;IA générer un planning optimisé.
                   </p>
                </motion.div>
              )}
            </AnimatePresence>

          </motion.div>
        ) : (
          <motion.div key="history-view" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-6">
             <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  { project: "Système Multi-Agent SMA", date: "Soumis il y a 2h", status: "Validé", author: "Aziz" },
                  { project: "Dashboard Analytique", date: "Soumis hier", status: "En attente", author: "Yosr" }
                ].map((item, i) => (
                  <div key={i} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all group cursor-pointer">
                     <div className="flex justify-between items-start mb-6">
                        <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-500 group-hover:scale-110 transition-transform">
                           <History size={24} />
                        </div>
                        <span className={`px-3 py-1 text-[10px] font-black uppercase rounded-lg border ${item.status === 'Validé' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
                           {item.status}
                        </span>
                     </div>
                     <h4 className="font-black text-slate-800 text-base mb-1">{item.project}</h4>
                     <p className="text-[11px] text-slate-400 font-bold mb-6 tracking-tight">{item.date} par <span className="text-slate-600 font-black">{item.author}</span></p>
                     <button className="text-xs font-black text-emerald-500 uppercase tracking-widest flex items-center gap-2 group-hover:translate-x-1 transition-transform">
                        Voir le planning <ArrowRight size={14} />
                     </button>
                  </div>
                ))}
                <button className="flex flex-col items-center justify-center p-6 rounded-[2.5rem] border-2 border-dashed border-slate-200 hover:bg-slate-50 hover:border-emerald-300 transition-all text-slate-400 hover:text-emerald-500 min-h-[220px]">
                   <FileText size={40} className="mb-4 opacity-30" />
                   <span className="font-black uppercase text-[11px] tracking-widest">Voir plus d&apos;archives</span>
                </button>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
