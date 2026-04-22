"use client"

import React, { useState, useEffect } from "react"
import axios from "axios"
import { 
  Calendar, Paperclip, MoreVertical, Plus, Sparkles, Loader2, 
  ArrowRight, Eye, CheckCircle2, Clock, AlertTriangle,
  Send, HelpCircle, X, Code, ClipboardCheck, Rocket,
  User, Check, ChevronRight
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useAuthStore } from "@/lib/store"
import { useAppData } from "@/context/AppDataContext"
import { motion, AnimatePresence } from "framer-motion"
import confetti from "canvas-confetti"

export interface Task {
  _id: string
  project_id: string
  title: string
  description?: string
  status: string
  priority: string
  deadline?: string
  assignee_ids?: string[]
  attachments?: string[]
  review_feedback?: string
}

const TaskCard = ({ task, onSelect, onAdvance, onSOS }: any) => {
  const isUrgent = task.priority === 'URGENT' || task.priority === 'HIGH';
  const isBlocked = task.status === 'BLOCKED' || task.status === 'SOS';

  return (
    <motion.div 
      layout
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className={`p-6 mb-5 bg-white rounded-[2.5rem] border ${
        isBlocked ? 'border-rose-100 shadow-[0_10px_30px_rgba(244,63,94,0.05)]' : 'border-slate-100 shadow-sm'
      } relative overflow-hidden group hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300`}
    >
      <div className={`absolute top-0 left-0 w-2 h-full ${
        isBlocked ? 'bg-rose-500' : 
        task.priority === 'HIGH' ? 'bg-amber-500' : 'bg-[#06B6D4]'
      }`} />

      <div className="flex justify-between items-start mb-4">
        <Badge className="bg-slate-50 text-slate-400 border-none text-[9px] font-black uppercase tracking-widest px-3 py-1">
           {task.project_id?.substring(0, 8) || "SMA-TASK"}
        </Badge>
        {isBlocked && (
            <div className="animate-pulse text-rose-500">
                <AlertTriangle size={18} />
            </div>
        )}
      </div>

      <h4 className="font-black text-lg text-[#0F172A] leading-tight mb-4 group-hover:text-[#06B6D4] transition-colors line-clamp-2">
        {task.title}
      </h4>

      <div className="flex flex-wrap gap-2 mb-6">
        <Badge className={`px-3 py-1 rounded-lg border-none shadow-sm ${
            task.priority === 'HIGH' || task.priority === 'URGENT' 
                ? 'bg-rose-50 text-rose-600' 
                : 'bg-cyan-50 text-cyan-600'
        } text-[9px] font-black uppercase tracking-widest`}>
           {task.priority || "NORMAL"}
        </Badge>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 py-1">
           <Calendar size={12} className="text-slate-300" /> {task.deadline ? new Date(task.deadline).toLocaleDateString() : 'Prochainement'}
        </span>
      </div>

      <div className="flex items-center justify-between pt-6 border-t border-slate-50">
         <div className="flex -space-x-2">
            <div className="size-8 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-slate-400">
                <User size={14} />
            </div>
         </div>
         <div className="flex gap-2">
            {task.status !== 'DONE' && (
               <button 
                onClick={() => onAdvance(task)}
                className="px-5 py-2.5 bg-[#06B6D4] text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-lg shadow-cyan-100 flex items-center gap-2"
               >
                 AVANCER <ChevronRight size={14} />
               </button>
            )}
            {!isBlocked && task.status !== 'DONE' && (
                <button onClick={() => onSOS(task)} className="p-2.5 bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white rounded-2xl transition-all border border-rose-100 shadow-sm">
                   <HelpCircle size={20} />
                </button>
            )}
         </div>
      </div>
    </motion.div>
  )
}

export default function KanbanBoard({ initialTasks, onUpdate }: any) {
  const [tasks, setTasks] = useState(initialTasks || [])
  const [activeModal, setActiveModal] = useState<string | null>(null)
  const [selectedTask, setSelectedTask] = useState<any>(null)
  const [sosReason, setSosReason] = useState("")
  const [loading, setLoading] = useState(false)
  const { token } = useAuthStore()

  const columns = ["TODO", "IN_PROGRESS", "REVIEW", "DONE", "BLOCKED"]
  const columnLabels: Record<string, string> = {
    "TODO": "À FAIRE",
    "IN_PROGRESS": "EN COURS",
    "REVIEW": "EN REVUE",
    "DONE": "TERMINÉ",
    "BLOCKED": "BLOQUÉ / SOS"
  }

  const updateStatus = async (task: any, newStatus: string) => {
    try {
      setTasks((prev: any) => prev.map((t: any) => t._id === task._id ? { ...t, status: newStatus } : t))
      if (onUpdate) await onUpdate(task._id, { status: newStatus })
      
      // Attempt API call, fail silently if not connected yet
      try {
        await axios.patch(`http://localhost:8000/api/tasks/${task._id}/status?new_status=${newStatus}`, {}, {
            headers: { Authorization: `Bearer ${token}` }
        })
      } catch (e) {}
    } catch (err) {
      console.error("Error updating status", err)
    }
  }

  const handleAdvance = async (task: any) => {
    setSelectedTask(task)
    if (task.status === "TODO" || task.status === "BLOCKED") {
      await updateStatus(task, "IN_PROGRESS")
    } else if (task.status === "IN_PROGRESS") {
      setActiveModal("REVIEW_MODAL")
    } else if (task.status === "REVIEW") {
      setActiveModal("DONE_MODAL")
    }
  }

  const handleSOSSubmit = async () => {
    if (!selectedTask || !sosReason) return
    setLoading(true)
    try {
      // Real API attempt
      try {
        await axios.post(`http://localhost:8000/api/communication/${selectedTask.project_id}/sos?task_id=${selectedTask._id}&reason=${encodeURIComponent(sosReason)}`, {}, {
            headers: { Authorization: `Bearer ${token}` }
        })
      } catch (e) {}
      
      await updateStatus(selectedTask, "BLOCKED")
      setActiveModal(null)
      setSosReason("")
    } catch (err) {
      console.error("SOS failed", err)
    } finally {
      setLoading(false)
    }
  }

  const handleFinishReview = () => {
    updateStatus(selectedTask, "REVIEW")
    setActiveModal(null)
  }

  const handleFinishDelivery = () => {
    updateStatus(selectedTask, "DONE")
    setActiveModal(null)
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#06B6D4', '#6366F1', '#10B981']
    })
  }

  return (
    <div className="flex gap-10 overflow-x-auto pb-10 h-[calc(100vh-320px)] no-scrollbar min-w-full">
      {columns.map(col => {
        const colTasks = tasks.filter((t: any) => t.status === col)
        return (
          <div key={col} className="flex-1 flex flex-col min-w-[360px] max-w-[360px]">
            <div className="flex items-center justify-between mb-8 px-4">
              <div className="flex items-center gap-4">
                <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em]">{columnLabels[col]}</h3>
                <span className="bg-slate-100 text-slate-500 text-[10px] font-black px-3 py-1 rounded-full">
                  {colTasks.length}
                </span>
              </div>
            </div>

            <div className="flex-1 space-y-2 p-4 rounded-[3.5rem] bg-slate-50/50 border border-slate-100/50 overflow-y-auto no-scrollbar">
               <AnimatePresence>
                 {colTasks.length > 0 ? colTasks.map((task: any) => (
                   <TaskCard 
                    key={task._id} 
                    task={task} 
                    onSelect={(t: any) => setSelectedTask(t)}
                    onAdvance={handleAdvance}
                    onSOS={(t: any) => {
                        setSelectedTask(t);
                        setActiveModal("SOS_MODAL");
                    }}
                   />
                 )) : (
                   <div className="py-20 flex flex-col items-center justify-center text-center px-10">
                      <div className="size-16 rounded-[2rem] bg-white flex items-center justify-center text-slate-100 mb-4 border border-slate-50 shadow-sm">
                         <ClipboardCheck size={32} />
                      </div>
                      <p className="text-[10px] font-black text-slate-200 uppercase tracking-widest">Section Vide</p>
                   </div>
                 )}
               </AnimatePresence>
               
               <button className="w-full py-6 border-2 border-dashed border-slate-200 rounded-[2.5rem] text-slate-300 text-[10px] font-black uppercase tracking-widest hover:border-[#06B6D4]/50 hover:text-[#06B6D4] hover:bg-cyan-50 transition-all flex items-center justify-center gap-3 group mt-4">
                  <Plus size={16} className="group-hover:rotate-90 transition-transform" /> AJOUTER UNE UNITÉ
               </button>
            </div>
          </div>
        )
      })}

      {/* MODALS */}
      <AnimatePresence>
        {activeModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setActiveModal(null)}
              className="absolute inset-0 bg-[#0F172A]/80 backdrop-blur-md" 
            />
            
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 30 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 30 }}
              className="relative w-full max-w-xl bg-white rounded-[3.5rem] overflow-hidden shadow-2xl"
            >
               {activeModal === "REVIEW_MODAL" && (
                 <div className="p-12 space-y-10">
                    <div className="flex justify-between items-start">
                       <div className="size-16 bg-cyan-50 rounded-[1.5rem] flex items-center justify-center text-[#06B6D4] border border-cyan-100 shadow-sm transform -rotate-6">
                          <CheckCircle2 size={32} />
                       </div>
                       <button onClick={() => setActiveModal(null)} className="p-3 bg-slate-50 rounded-2xl text-slate-400 hover:text-slate-600 transition-all"><X /></button>
                    </div>
                    <div>
                       <h2 className="text-3xl font-black text-[#0F172A] tracking-tight mb-2">PRÊT POUR LA REVUE ?</h2>
                       <p className="text-slate-400 font-medium text-sm">Votre travail sera analysé par les agents IA et le Team Lead pour validation finale.</p>
                    </div>
                    <div className="space-y-4">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">NOTES D'AVANCEMENT</label>
                        <textarea 
                            placeholder="Décrivez brièvement votre travail..."
                            className="w-full h-40 bg-slate-50 border border-slate-100 rounded-[2rem] p-6 text-sm font-medium focus:ring-4 focus:ring-cyan-50 focus:border-[#06B6D4] transition-all resize-none shadow-inner"
                        />
                    </div>
                    <button 
                      onClick={handleFinishReview}
                      className="w-full py-5 bg-[#06B6D4] text-white rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-cyan-100 hover:scale-[1.02] active:scale-95 transition-all"
                    >
                       SOUMETTRE À LA REVUE
                    </button>
                 </div>
               )}

               {activeModal === "DONE_MODAL" && (
                 <div className="p-12 space-y-10">
                    <div className="flex justify-between items-start">
                       <div className="size-16 bg-emerald-50 rounded-[1.5rem] flex items-center justify-center text-emerald-500 border border-emerald-100 shadow-sm transform -rotate-6">
                          <Rocket size={32} />
                       </div>
                       <button onClick={() => setActiveModal(null)} className="p-3 bg-slate-50 rounded-2xl text-slate-400 hover:text-slate-600 transition-all"><X /></button>
                    </div>
                    <div>
                       <h2 className="text-3xl font-black text-[#0F172A] tracking-tight mb-2">VALIDATION FINALE</h2>
                       <p className="text-slate-400 font-medium text-sm">Félicitations ! Vous vous apprêtez à finaliser la tâche : <span className="text-[#06B6D4] font-black">"{selectedTask?.title}"</span></p>
                    </div>
                    <div className="space-y-6">
                        <textarea 
                            placeholder="Observations finales et livrables (liens, docs)..."
                            className="w-full h-32 bg-slate-50 border border-slate-100 rounded-[2rem] p-6 text-sm font-medium focus:ring-4 focus:ring-cyan-50 transition-all resize-none shadow-inner"
                        />
                        <button 
                            onClick={handleFinishDelivery}
                            className="w-full py-5 bg-emerald-500 text-white rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-emerald-100 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-4"
                        >
                            <Check size={20} /> ARCHIVER LA MISSION
                        </button>
                    </div>
                 </div>
               )}

               {activeModal === "SOS_MODAL" && (
                 <div className="p-12 space-y-10">
                    <div className="flex justify-between items-start">
                       <div className="size-16 bg-rose-50 rounded-[1.5rem] flex items-center justify-center text-rose-500 border border-rose-100 shadow-xl shadow-rose-100 animate-pulse">
                          <AlertTriangle size={32} />
                       </div>
                       <button onClick={() => setActiveModal(null)} className="p-3 bg-slate-50 rounded-2xl text-slate-400 hover:text-slate-600 transition-all"><X /></button>
                    </div>
                    <div>
                       <h2 className="text-3xl font-black text-[#0F172A] tracking-tight mb-2">SIGNAL SOS</h2>
                       <p className="text-slate-400 font-medium text-sm">Un signal prioritaire sera envoyé immédiatement au Project Manager et Team Lead.</p>
                    </div>
                    <div className="space-y-4">
                        <label className="text-[10px] font-black text-rose-400 uppercase tracking-widest ml-1">DÉTAIL DU BLOCAGE</label>
                        <textarea 
                            value={sosReason}
                            onChange={(e) => setSosReason(e.target.value)}
                            placeholder="Décrivez précisément l'obstacle technique ou organisationnel..."
                            className="w-full h-40 bg-rose-50/50 border border-rose-100 rounded-[2rem] p-6 text-sm font-medium focus:ring-4 focus:ring-rose-50 transition-all resize-none shadow-inner text-rose-900 placeholder:text-rose-200"
                        />
                    </div>
                    <button 
                      disabled={loading || !sosReason}
                      onClick={handleSOSSubmit}
                      className="w-full py-5 bg-rose-500 text-white rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-rose-100 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-4 disabled:opacity-50"
                    >
                       {loading ? <Loader2 className="animate-spin text-white" /> : <Send size={20} />}
                       DÉCLENCHER LE PROTOCOLE SOS
                    </button>
                 </div>
               )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
