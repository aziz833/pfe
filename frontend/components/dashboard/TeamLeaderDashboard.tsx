"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  AlertTriangle, CheckCircle2, Clock, Zap, Users, BarChart3,
  RotateCw, ChevronRight, X, Loader2, Calendar, Activity, 
  MoreHorizontal, MessageSquare, Send, Plus, Search, 
  Check, ShieldAlert
} from "lucide-react"
import { useTeamLeaderAI, Task } from "@/lib/hooks/agile_hooks"
import { Badge } from "@/components/ui/badge"

/* ─── Issue badge ─── */
const ISSUE_CONFIG: Record<string, { label: string; color: string; bg: string; border: string }> = {
  BLOCKED:  { label: "BLOQUÉ",   color: "text-rose-600",   bg: "bg-rose-50",   border: "border-rose-100" },
  DELAYED:  { label: "RETARD",   color: "text-orange-600", bg: "bg-orange-50", border: "border-orange-100" },
  AT_RISK:  { label: "À RISQUE", color: "text-amber-600",  bg: "bg-amber-50",  border: "border-amber-100" },
  STAGNANT: { label: "STAGNANT", color: "text-slate-500",  bg: "bg-slate-50",  border: "border-slate-100" },
}

/* ─── Meeting Suggestion Popup ─── */
function MeetingSuggestionPopup({
  task,
  insight,
  onClose,
}: {
  task: Task
  insight: any
  onClose: () => void
}) {
  const meeting = insight?.meeting
  if (!meeting?.needs_meeting) return null

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center p-4"
    >
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
        className="relative w-full max-w-lg bg-white rounded-[2.5rem] p-10 space-y-6 shadow-2xl border border-slate-100"
      >
        <button onClick={onClose} className="absolute top-6 right-8 p-2 text-slate-300 hover:text-slate-600 rounded-xl hover:bg-slate-50 transition-all">
          <X size={20} />
        </button>

        <div className="flex items-center gap-5">
          <div className="size-16 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600 shadow-sm border border-amber-100">
            <Calendar size={32} />
          </div>
          <div>
            <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-1">Agent Planning IA</p>
            <h3 className="text-xl font-extrabold text-[#0F172A]">Invitation Réunion Spontanée</h3>
          </div>
        </div>

        <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
          <p className="text-sm text-slate-500 leading-relaxed font-medium italic">"{meeting.ai_message || `Un blocage a été détecté sur la tâche '${task.title}'. Une discussion rapide est recommandée pour débloquer la situation.`}"</p>
        </div>

        <div className="space-y-3">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ORDRE DU JOUR SUGGÉRÉ</p>
          <div className="bg-white border border-slate-100 rounded-2xl p-4 space-y-2">
             <div className="flex items-center gap-3 text-sm text-slate-600 font-medium">
                <Check size={14} className="text-emerald-500" />
                <span>Analyse de l'obstacle technique</span>
             </div>
             <div className="flex items-center gap-3 text-sm text-slate-600 font-medium">
                <Check size={14} className="text-emerald-500" />
                <span>Réallocation des ressources</span>
             </div>
          </div>
        </div>

        <div className="flex gap-4 pt-2">
          <button
            onClick={onClose}
            className="flex-1 py-4 bg-slate-50 text-slate-400 rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-slate-100 transition-all"
          >
            Ignorer
          </button>
          <button
            className="flex-1 py-4 bg-[#06B6D4] text-white rounded-2xl text-xs font-bold uppercase tracking-widest hover:scale-105 transition-all shadow-lg shadow-cyan-100 flex items-center justify-center gap-2"
          >
            <Send size={14} /> <span>Envoyer l'Invite</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ─── Task Row ─── */
function TaskProgressRow({
  task,
  insight,
  onAnalyze,
  analyzing,
}: {
  task: Task
  insight: any
  onAnalyze: (task: Task) => void
  analyzing: boolean
}) {
  const [showMeeting, setShowMeeting] = useState(false)
  const issue = task.issue_type ? ISSUE_CONFIG[task.issue_type] : null
  const risk = insight?.risk

  return (
    <>
      <motion.div
        layout
        className={`professional-card rounded-[2rem] p-6 transition-all group border-l-4 ${
          issue ? `border-l-${issue.color.split('-')[1]}-500 ${issue.bg}` : "border-l-slate-200"
        }`}
      >
        <div className="flex items-center gap-6">
          {/* Task info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-2">
              <h4 className="text-lg font-bold text-[#0F172A] truncate">{task.title}</h4>
              {issue && (
                <Badge className={`${issue.bg} ${issue.color} border-none font-black text-[9px] px-2 py-0.5 animate-pulse`}>
                  {issue.label}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-4 text-[11px] text-slate-400 font-bold">
              <span className="flex items-center gap-1.5 uppercase tracking-wide">
                <Clock size={12} className="text-slate-300" />
                {task.deadline ? new Date(task.deadline).toLocaleDateString("fr-FR") : "Sans échéance"}
              </span>
              <span className="flex items-center gap-1.5 uppercase tracking-wide">
                <Activity size={12} className="text-slate-300" />
                {task.activity_count} Mises à jour
              </span>
              {task.days_left !== null && task.days_left !== undefined && (
                <span className={`font-black ${task.days_left < 0 ? "text-rose-500" : "text-emerald-500"}`}>
                   {task.days_left < 0 ? `${Math.abs(task.days_left)}j retard ⚠️` : `${task.days_left}j restants`}
                </span>
              )}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-48 shrink-0 space-y-2">
            <div className="flex justify-between items-end">
              <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest leading-none">Progression</p>
              <p className={`text-sm font-black text-[#0F172A]`}>{Math.round(task.progress ?? 0)}%</p>
            </div>
            <div className="h-2 bg-slate-50 rounded-full overflow-hidden border border-slate-100">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${task.progress ?? 0}%` }}
                className={`h-full rounded-full ${
                  task.progress >= 100 ? "bg-emerald-500" :
                  issue ? "bg-rose-500" : "bg-cyan-500"
                }`}
              />
            </div>
          </div>

          {/* AI Status */}
          <div className="shrink-0 flex items-center gap-4">
             {risk && (
               <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border ${
                 risk.risk_level === "CRITICAL" ? "bg-rose-50 text-rose-600 border-rose-100" :
                 risk.risk_level === "HIGH"     ? "bg-orange-50 text-orange-600 border-orange-100" :
                 risk.risk_level === "MEDIUM"   ? "bg-amber-50 text-amber-600 border-amber-100" :
                                                  "bg-emerald-50 text-emerald-600 border-emerald-100"
               }`}>
                 IA: {risk.risk_level}
               </div>
             )}

             <div className="flex items-center gap-2">
                {issue && (
                  <button
                    onClick={() => setShowMeeting(true)}
                    className="p-3 bg-amber-50 text-amber-600 rounded-xl hover:bg-amber-100 transition-all shadow-sm border border-amber-100"
                    title="Planifier une réunion corrective"
                  >
                    <Calendar size={18} />
                  </button>
                )}
                <button
                  onClick={() => onAnalyze(task)}
                  disabled={analyzing}
                  className="p-3 bg-cyan-50 text-cyan-600 rounded-xl hover:bg-cyan-100 transition-all shadow-sm border border-cyan-100 disabled:opacity-30"
                  title="Analyse IA profonde"
                >
                  {analyzing ? <Loader2 size={18} className="animate-spin" /> : <Zap size={18} />}
                </button>
             </div>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {showMeeting && (
          <MeetingSuggestionPopup task={task} insight={insight} onClose={() => setShowMeeting(false)} />
        )}
      </AnimatePresence>
    </>
  )
}

/* ─── Main Dashboard ─── */
export default function TeamLeaderDashboard() {
  const { dashboard, loading, aiInsights, analyzeTask, refetch } = useTeamLeaderAI()
  const [analyzingId, setAnalyzingId] = useState<string | null>(null)
  const [filter, setFilter] = useState<string>("all")
  const [showQuickTask, setShowQuickTask] = useState(false)

  const handleAnalyze = async (task: Task) => {
    setAnalyzingId(task._id)
    await analyzeTask(task)
    setAnalyzingId(null)
  }

  const filtered = dashboard?.tasks?.filter(t => {
    if (filter === "all") return true
    if (filter === "issues") return t.issue_type !== null
    return t.status.toLowerCase() === filter
  }) ?? []

  const summary = dashboard?.summary

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-2">
        <div>
          <h2 className="text-3xl font-extrabold text-[#0F172A] tracking-tight">Poste de Pilotage Agile</h2>
          <p className="text-slate-400 text-sm font-bold mt-1 uppercase tracking-widest">
             <span className="text-cyan-600">IA active</span> • Supervision en temps réel
          </p>
        </div>
        <div className="flex items-center gap-4">
           <button
             onClick={() => setShowQuickTask(!showQuickTask)}
             className="px-6 py-3 bg-white border border-slate-200 text-slate-600 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all flex items-center gap-2 hover:border-cyan-500 hover:text-cyan-600 shadow-sm"
           >
             <Plus size={16} /> <span>Assignation Rapide</span>
           </button>
           <button
             onClick={refetch}
             className="p-3 bg-white border border-slate-200 text-slate-400 rounded-2xl hover:text-cyan-600 hover:border-cyan-500 shadow-sm transition-all"
           >
             <RotateCw size={18} />
           </button>
        </div>
      </div>

      <AnimatePresence>
        {showQuickTask && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
             <div className="bg-white rounded-[2rem] border-2 border-dashed border-cyan-100 p-8 flex items-center gap-6 shadow-xl shadow-cyan-50">
                <div className="size-14 rounded-2xl bg-cyan-50 flex items-center justify-center text-cyan-600">
                   <Plus size={28} />
                </div>
                <div className="flex-1 grid grid-cols-3 gap-6">
                   <input type="text" placeholder="Titre de la tâche..." className="bg-slate-50 border-none rounded-xl px-4 py-3" />
                   <select className="bg-slate-50 border-none rounded-xl px-4 py-3">
                      <option>Assigner à...</option>
                      <option>Mohamed Amine</option>
                      <option>Yosr</option>
                      <option>Tassnime</option>
                   </select>
                   <button className="bg-[#06B6D4] text-white font-bold rounded-xl py-3 hover:scale-105 transition-all">Assigner via IA →</button>
                </div>
                <button onClick={() => setShowQuickTask(false)} className="text-slate-300 hover:text-rose-500"><X size={20} /></button>
             </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Summary KPIs */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {[
            { label: "Total", value: summary.total,       color: "text-slate-600",   icon: BarChart3, bg: "bg-slate-50" },
            { label: "En cours", value: summary.in_progress, color: "text-blue-600",    icon: Activity, bg: "bg-blue-50" },
            { label: "Terminées", value: summary.done,      color: "text-emerald-600", icon: CheckCircle2, bg: "bg-emerald-50" },
            { label: "Bloquées", value: summary.blocked,    color: "text-rose-600",    icon: AlertTriangle, bg: "bg-rose-50" },
            { label: "À risque",  value: summary.at_risk,   color: "text-amber-600",   icon: Clock, bg: "bg-amber-50" },
          ].map(kpi => (
            <div key={kpi.label} className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex flex-col items-center">
              <div className={`size-10 rounded-xl ${kpi.bg} ${kpi.color} flex items-center justify-center mb-4 shadow-sm`}>
                 <kpi.icon size={20} />
              </div>
              <p className={`text-3xl font-black ${kpi.color}`}>{kpi.value}</p>
              <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mt-1">{kpi.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filters & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-2">
        <div className="flex gap-2">
          {[
            { key: "all",         label: "Toutes" },
            { key: "issues",      label: "🚨 Alertes" },
            { key: "in_progress", label: "En cours" },
            { key: "done",        label: "Terminée" },
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-5 py-2.5 rounded-full text-[11px] font-black uppercase tracking-widest transition-all ${
                filter === f.key
                  ? "bg-[#06B6D4] text-white shadow-lg shadow-cyan-100"
                  : "bg-white border border-slate-200 text-slate-400 hover:text-cyan-600"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        
        <div className="flex items-center gap-4 text-xs font-bold text-slate-400 bg-white px-5 py-2 rounded-full border border-slate-100">
           <span>TRI: RÉCENT</span>
           <div className="w-px h-3 bg-slate-100" />
           <span className="text-[#0F172A]">{filtered.length} TÂCHES</span>
        </div>
      </div>

      {/* Tasks List */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-40 space-y-4">
          <Loader2 size={48} className="animate-spin text-cyan-500" />
          <p className="text-sm font-bold text-slate-400 uppercase tracking-[0.2em] animate-pulse">Synchronisation des données...</p>
        </div>
      ) : (
        <div className="space-y-6">
          <AnimatePresence mode="popLayout">
            {filtered.map(task => (
              <TaskProgressRow
                key={task._id}
                task={task}
                insight={aiInsights[task._id] ?? null}
                onAnalyze={handleAnalyze}
                analyzing={analyzingId === task._id}
              />
            ))}
          </AnimatePresence>
          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-32 bg-white/50 border-2 border-dashed border-slate-100 rounded-[3rem]">
              <CheckCircle2 size={48} className="text-emerald-200 mb-4" />
              <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Aucune alerte détectée</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
