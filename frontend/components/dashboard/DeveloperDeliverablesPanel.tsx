"use client"

import { useState, useRef, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Upload, Link, CheckCircle2, Clock, AlertTriangle, Loader2,
  ChevronDown, ChevronUp, FileText, Github, ExternalLink,
  Plus, X, Check, Zap, Package, ArrowRight
} from "lucide-react"
import { useTasks, useDeliverables, Task } from "@/lib/hooks/agile_hooks"
import { useAuthStore } from "@/lib/store"

/* ─── Priority colors ─── */
const PRIORITY_STYLES: Record<string, string> = {
  HIGH:   "bg-rose-500/10 text-rose-400 border-rose-500/20",
  URGENT: "bg-rose-500/10 text-rose-400 border-rose-500/20",
  MEDIUM: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  LOW:    "bg-slate-500/10 text-slate-400 border-slate-500/20",
}

const STATUS_COLORS: Record<string, string> = {
  TODO:        "text-slate-400",
  IN_PROGRESS: "text-cyan-400",
  REVIEW:      "text-violet-400",
  DONE:        "text-emerald-400",
  BLOCKED:     "text-rose-400",
  BACKLOG:     "text-slate-500",
}

/* ─── Sub-task checklist ─── */
function SubTaskList({
  taskId,
  subTasks,
  onUpdate
}: {
  taskId: string
  subTasks: { title: string; completed: boolean }[]
  onUpdate: (taskId: string, subTasks: { title: string; completed: boolean }[]) => void
}) {
  const toggle = (i: number) => {
    const updated = subTasks.map((st, idx) =>
      idx === i ? { ...st, completed: !st.completed } : st
    )
    onUpdate(taskId, updated)
  }

  return (
    <div className="space-y-2 mt-4">
      {subTasks.map((st, i) => (
        <button
          key={i}
          onClick={() => toggle(i)}
          className="flex items-center gap-3 w-full text-left group"
        >
          <span className={`size-5 rounded-lg border flex items-center justify-center shrink-0 transition-all ${
            st.completed
              ? "bg-emerald-500 border-emerald-500"
              : "border-white/10 bg-white/5 group-hover:border-cyan-500/40"
          }`}>
            {st.completed && <Check size={12} className="text-black" />}
          </span>
          <span className={`text-xs font-medium transition-all ${
            st.completed ? "line-through text-white/20" : "text-white/60"
          }`}>{st.title}</span>
        </button>
      ))}
    </div>
  )
}

/* ─── Upload Modal ─── */
function UploadDeliverableModal({
  task,
  onClose,
}: {
  task: Task
  onClose: () => void
}) {
  const { user } = useAuthStore()
  const { submitFile, submitLink, uploading } = useDeliverables(user?.id || "")
  const [mode, setMode] = useState<"file" | "link">("file")
  const [link, setLink] = useState("")
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = async (file: File) => {
    await submitFile(task._id, task.project_id, file)
    onClose()
  }

  const handleLink = async () => {
    if (!link.trim()) return
    await submitLink(task._id, task.project_id, link.trim())
    onClose()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[150] flex items-center justify-center p-4"
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-xl" onClick={onClose} />
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="relative w-full max-w-lg glass-card border border-white/10 rounded-[3rem] overflow-hidden shadow-2xl p-8 space-y-6"
      >
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <p className="text-[10px] font-bold text-cyan-400/60 uppercase tracking-widest mb-1">Soumettre un livrable</p>
            <h3 className="text-lg font-orbitron font-black text-white leading-tight line-clamp-2">{task.title}</h3>
          </div>
          <button onClick={onClose} className="p-2 text-white/20 hover:text-white transition-colors rounded-xl hover:bg-white/5">
            <X size={18} />
          </button>
        </div>

        {/* Mode Toggle */}
        <div className="flex gap-2 p-1.5 bg-white/5 rounded-2xl border border-white/5">
          {(["file", "link"] as const).map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`flex-1 py-2.5 rounded-xl text-[11px] font-orbitron font-black uppercase tracking-widest transition-all ${
                mode === m
                  ? "bg-cyan-500 text-black shadow-[0_0_20px_rgba(0,255,209,0.3)]"
                  : "text-white/30 hover:text-white"
              }`}
            >
              {m === "file" ? <span className="flex items-center justify-center gap-2"><Upload size={14} /> Fichier</span>
                           : <span className="flex items-center justify-center gap-2"><Link size={14} /> Lien</span>}
            </button>
          ))}
        </div>

        {/* File drop zone */}
        {mode === "file" && (
          <div
            onDragOver={e => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            className={`cursor-pointer border-2 border-dashed rounded-3xl p-10 flex flex-col items-center justify-center gap-4 transition-all ${
              dragOver
                ? "border-cyan-500 bg-cyan-500/5 shadow-[0_0_30px_rgba(0,255,209,0.2)]"
                : "border-white/10 hover:border-cyan-500/40 hover:bg-white/[0.02]"
            }`}
          >
            <input ref={inputRef} type="file" className="hidden" onChange={e => { if (e.target.files?.[0]) handleFile(e.target.files[0]) }} />
            {uploading ? (
              <Loader2 size={32} className="animate-spin text-cyan-400" />
            ) : (
              <>
                <div className="size-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                  <Upload size={28} />
                </div>
                <p className="text-white/40 text-sm font-medium text-center">
                  Glissez ici ou cliquez pour sélectionner
                </p>
                <p className="text-white/20 text-[10px] uppercase tracking-widest">PDF, ZIP, Code, Images…</p>
              </>
            )}
          </div>
        )}

        {/* Link mode */}
        {mode === "link" && (
          <div className="space-y-4">
            <div className="relative">
              <Github size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
              <input
                value={link}
                onChange={e => setLink(e.target.value)}
                placeholder="https://github.com/... ou lien Drive"
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-11 pr-4 text-sm text-white focus:outline-none focus:border-cyan-500/50 transition-all"
              />
            </div>
            <button
              onClick={handleLink}
              disabled={uploading || !link.trim()}
              className="w-full py-4 bg-cyan-500 text-black rounded-2xl font-orbitron font-black text-sm uppercase tracking-widest hover:bg-white transition-all flex items-center justify-center gap-3 disabled:opacity-40"
            >
              {uploading ? <Loader2 size={18} className="animate-spin" /> : <ExternalLink size={18} />}
              <span>Soumettre le Lien</span>
            </button>
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}

/* ─── Task Card ─── */
function DeliverableCard({ task, deliverables }: { task: Task; deliverables: any[] }) {
  const [expanded, setExpanded] = useState(false)
  const [showUpload, setShowUpload] = useState(false)
  const { updateProgress } = useTasks()

  const taskDeliverables = deliverables.filter(d => d.task_id === task._id)
  const progress = task.progress ?? 0
  const isBlocked = task.status === "BLOCKED"

  return (
    <>
      <motion.div
        layout
        whileHover={{ y: -3 }}
        className={`glass-card border rounded-[2.5rem] overflow-hidden transition-all ${
          isBlocked
            ? "border-rose-500/30 shadow-[0_0_30px_rgba(244,63,94,0.08)]"
            : "border-white/8 hover:border-cyan-500/20 hover:shadow-[0_0_30px_rgba(0,255,209,0.05)]"
        }`}
      >
        {/* Top accent bar */}
        <div className={`h-1 w-full ${
          isBlocked ? "bg-rose-500" :
          progress >= 100 ? "bg-emerald-500" :
          progress > 0 ? "bg-gradient-to-r from-cyan-500 to-violet-500" : "bg-white/5"
        }`} style={progress > 0 && progress < 100 ? { backgroundSize: `${progress}% 100%`, backgroundRepeat: "no-repeat" } : {}} />

        <div className="p-6">
          {/* Header Row */}
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex-1 min-w-0">
              <span className={`text-[9px] font-orbitron font-black uppercase tracking-[0.2em] ${STATUS_COLORS[task.status] ?? "text-white/30"}`}>
                ● {task.status.replace("_", " ")}
              </span>
              <h4 className="text-base font-orbitron font-black text-white leading-tight mt-1 line-clamp-2">
                {task.title}
              </h4>
            </div>
            <span className={`text-[9px] font-black uppercase px-3 py-1.5 rounded-xl border ${PRIORITY_STYLES[task.priority] ?? PRIORITY_STYLES.LOW}`}>
              {task.priority}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1.5 mb-5">
            <div className="flex justify-between items-center">
              <span className="text-[9px] font-bold text-white/30 uppercase tracking-widest">Progression</span>
              <span className={`text-[11px] font-black ${progress >= 100 ? "text-emerald-400" : progress > 0 ? "text-cyan-400" : "text-white/20"}`}>
                {progress}%
              </span>
            </div>
            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className={`h-full rounded-full ${
                  progress >= 100 ? "bg-emerald-500" :
                  isBlocked ? "bg-rose-500" :
                  "bg-gradient-to-r from-cyan-500 to-violet-500"
                }`}
              />
            </div>
          </div>

          {/* Meta row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {task.deadline && (
                <span className={`flex items-center gap-1.5 text-[10px] font-bold ${
                  task.days_left !== null && task.days_left !== undefined && task.days_left < 0
                    ? "text-rose-400" : "text-white/30"
                }`}>
                  <Clock size={11} />
                  {task.deadline ? new Date(task.deadline).toLocaleDateString("fr-FR") : "—"}
                </span>
              )}
              {taskDeliverables.length > 0 && (
                <span className="flex items-center gap-1.5 text-[10px] font-bold text-violet-400">
                  <Package size={11} />
                  {taskDeliverables.length} livrable(s)
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowUpload(true)}
                className="px-4 py-2 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-2xl text-[10px] font-orbitron font-black uppercase tracking-widest hover:bg-cyan-500 hover:text-black hover:shadow-[0_0_20px_rgba(0,255,209,0.3)] transition-all flex items-center gap-2"
              >
                <Upload size={12} /> <span>Livrable</span>
              </button>
              {task.sub_tasks?.length > 0 && (
                <button
                  onClick={() => setExpanded(!expanded)}
                  className="p-2 text-white/20 hover:text-white transition-colors rounded-xl hover:bg-white/5"
                >
                  {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
              )}
            </div>
          </div>

          {/* Sub-tasks */}
          <AnimatePresence>
            {expanded && task.sub_tasks?.length > 0 && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="border-t border-white/5 mt-4 pt-4">
                  <p className="text-[9px] font-orbitron font-black text-white/20 uppercase tracking-widest mb-3">Sous-tâches</p>
                  <SubTaskList
                    taskId={task._id}
                    subTasks={task.sub_tasks}
                    onUpdate={updateProgress}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <AnimatePresence>
        {showUpload && (
          <UploadDeliverableModal task={task} onClose={() => setShowUpload(false)} />
        )}
      </AnimatePresence>
    </>
  )
}

/* ─── Main Panel ─── */
export default function DeveloperDeliverablesPanel() {
  const { user } = useAuthStore()
  const userId = user?.id || ""
  const { tasks, loading } = useTasks()
  const { deliverables } = useDeliverables(userId)
  const [filter, setFilter] = useState<string>("all")

  const FILTERS = ["all", "in_progress", "todo", "review", "blocked", "done"]

  const filtered = tasks.filter(t => {
    if (filter === "all") return true
    return t.status.toLowerCase() === filter
  })

  const doneCount  = tasks.filter(t => t.status === "DONE").length
  const activeCount = tasks.filter(t => t.status === "IN_PROGRESS").length
  const blockedCount = tasks.filter(t => t.status === "BLOCKED").length

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] font-orbitron font-black text-cyan-400/60 uppercase tracking-[0.3em] mb-1">MODULE DÉVELOPPEUR</p>
          <h2 className="text-2xl font-orbitron font-black text-white tracking-widest">
            Mes Livrables
          </h2>
          <p className="text-white/30 text-sm font-medium mt-1">Tâches assignées & soumission de livrables</p>
        </div>

        {/* KPI Mini-Bar */}
        <div className="flex gap-3">
          {[
            { label: "Actives", value: activeCount, color: "text-cyan-400" },
            { label: "Terminées", value: doneCount,  color: "text-emerald-400" },
            { label: "Bloquées", value: blockedCount, color: "text-rose-400" },
          ].map(kpi => (
            <div key={kpi.label} className="glass-card border border-white/8 rounded-2xl px-5 py-3 text-center">
              <p className={`text-xl font-orbitron font-black ${kpi.color}`}>{kpi.value}</p>
              <p className="text-[9px] text-white/30 uppercase tracking-widest font-bold">{kpi.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-[10px] font-orbitron font-black uppercase tracking-widest transition-all ${
              filter === f
                ? "bg-cyan-500 text-black shadow-[0_0_15px_rgba(0,255,209,0.3)]"
                : "bg-white/5 border border-white/8 text-white/30 hover:text-white"
            }`}
          >
            {f === "all" ? "Toutes" : f.replace("_", " ")}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={40} className="animate-spin text-cyan-500" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 glass-card border border-white/5 rounded-[3rem]">
          <div className="size-16 bg-white/5 rounded-3xl flex items-center justify-center mb-4">
            <Package size={28} className="text-white/10" />
          </div>
          <p className="text-white/20 font-orbitron font-black uppercase tracking-widest text-sm">Aucune tâche trouvée</p>
        </div>
      ) : (
        <motion.div layout className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          <AnimatePresence>
            {filtered.map(task => (
              <DeliverableCard key={task._id} task={task} deliverables={deliverables} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  )
}
