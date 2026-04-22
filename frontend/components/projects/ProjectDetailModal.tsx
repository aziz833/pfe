"use client"

import React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  X, Calendar, Target, Users, 
  DollarSign, TrendingUp, Zap, 
  CheckCircle2, Clock, BarChart3,
  MapPin, Briefcase, Info, ListChecks,
  ChevronRight, ArrowRight
} from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface ProjectDetailModalProps {
  project: any
  onClose: () => void
  appData: any
}

const ProjectDetailModal = ({ project, onClose, appData }: ProjectDetailModalProps) => {
  if (!project) return null

  const projectMembers = appData.membres.filter((m: any) => 
    project.membres?.includes(m.id)
  )

  const projectTasks = appData.taches.filter((t: any) => 
    t.projet_id === project.id
  )

  const stats = {
    total: projectTasks.length,
    done: projectTasks.filter((t: any) => t.statut === 'done').length,
    todo: projectTasks.filter((t: any) => t.statut === 'todo').length,
    inProgress: projectTasks.filter((t: any) => t.statut === 'in_progress').length,
    review: projectTasks.filter((t: any) => t.statut === 'review').length,
  }

  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#0F172A]/80 backdrop-blur-md" onClick={onClose} />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="bg-white w-full max-w-5xl rounded-[3rem] shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-8 border-b border-slate-100 flex justify-between items-start bg-slate-50/50">
           <div className="space-y-2">
              <div className="flex items-center gap-3">
                 <Badge className="bg-[#06B6D4] text-white border-none font-black text-[10px] uppercase tracking-widest px-3 py-1">
                   {project.domaine}
                 </Badge>
                 <Badge className={`border-none font-black text-[10px] uppercase tracking-widest px-3 py-1 ${
                   project.statut === 'en_cours' ? 'bg-emerald-50 text-emerald-600' : 
                   project.statut === 'planification' ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-500'
                 }`}>
                   {project.statut?.replace('_', ' ')}
                 </Badge>
              </div>
              <h2 className="text-3xl font-black text-[#0F172A] tracking-tight">{project.nom}</h2>
              <p className="text-slate-400 font-medium text-sm flex items-center gap-2">
                <Info size={14} /> ID: {project.id} • Créé le {new Date(project.createdAt).toLocaleDateString('fr-FR')}
              </p>
           </div>
           <button 
             onClick={onClose}
             className="p-4 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-slate-600 hover:shadow-md transition-all"
           >
             <X size={24} />
           </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
           <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              
              {/* Left Column: Description & Stats */}
              <div className="lg:col-span-7 space-y-10">
                 <section className="space-y-4">
                    <h3 className="text-xs font-black text-slate-300 uppercase tracking-[0.2em]">📝 DESCRIPTION DU PROJET</h3>
                    <p className="text-lg text-slate-600 font-medium leading-relaxed italic">
                       "{project.description}"
                    </p>
                 </section>

                 <section className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 shadow-sm">
                       <div className="flex items-center gap-3 text-slate-400 mb-2">
                          <Calendar size={18} />
                          <span className="text-[10px] font-black uppercase tracking-widest">DEADLINE</span>
                       </div>
                       <p className="text-xl font-black text-[#0F172A]">{project.deadline}</p>
                    </div>
                    <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 shadow-sm">
                       <div className="flex items-center gap-3 text-slate-400 mb-2">
                          <DollarSign size={18} />
                          <span className="text-[10px] font-black uppercase tracking-widest">BUDGET ALLOUÉ</span>
                       </div>
                       <p className="text-xl font-black text-emerald-600">{project.budget?.toLocaleString('fr-FR')} €</p>
                    </div>
                 </section>

                 {/* Progression Section */}
                 <section className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
                    <div className="flex justify-between items-end">
                       <div>
                          <h4 className="text-xs font-black text-slate-300 uppercase tracking-widest mb-1">AVANCEMENT</h4>
                          <p className="text-3xl font-black text-[#0F172A]">{project.progression}%</p>
                       </div>
                       <div className="text-right">
                          <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">TÂCHES COMPLÉTÉES</p>
                          <p className="text-xl font-black text-[#06B6D4]">{stats.done} / {stats.total}</p>
                       </div>
                    </div>
                    <div className="h-4 bg-slate-50 rounded-full border border-slate-100 overflow-hidden p-1 shadow-inner">
                       <motion.div 
                         initial={{ width: 0 }}
                         animate={{ width: `${project.progression}%` }}
                         className="h-full bg-gradient-to-r from-[#06B6D4] to-indigo-500 rounded-full"
                       />
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                       <div className="bg-slate-50 p-3 rounded-2xl text-center">
                          <p className="text-xs font-black text-slate-400">{stats.todo}</p>
                          <p className="text-[8px] font-bold text-slate-300 uppercase tracking-widest">Todo</p>
                       </div>
                       <div className="bg-blue-50 p-3 rounded-2xl text-center">
                          <p className="text-xs font-black text-blue-600">{stats.inProgress}</p>
                          <p className="text-[8px] font-bold text-blue-300 uppercase tracking-widest">Doing</p>
                       </div>
                       <div className="bg-amber-50 p-3 rounded-2xl text-center">
                          <p className="text-xs font-black text-amber-600">{stats.review}</p>
                          <p className="text-[8px] font-bold text-amber-300 uppercase tracking-widest">Review</p>
                       </div>
                       <div className="bg-emerald-50 p-3 rounded-2xl text-center">
                          <p className="text-xs font-black text-emerald-600">{stats.done}</p>
                          <p className="text-[8px] font-bold text-emerald-300 uppercase tracking-widest">Done</p>
                       </div>
                    </div>
                 </section>

                 {/* Sprints Section */}
                 {project.sprints?.length > 0 && (
                   <section className="space-y-6">
                      <h3 className="text-xs font-black text-slate-300 uppercase tracking-[0.2em]">🏃 SPRINT SESSIONS</h3>
                      <div className="space-y-3">
                         {project.sprints.map((sprint: any) => (
                           <div key={sprint.id} className="bg-white border border-slate-100 rounded-3xl p-5 flex items-center justify-between hover:shadow-md transition-all">
                              <div className="flex items-center gap-4">
                                 <div className="size-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 font-black text-xs">S{sprint.numero}</div>
                                 <div>
                                    <p className="text-sm font-black text-[#0F172A]">{sprint.nom}</p>
                                    <p className="text-[10px] font-bold text-slate-400">{sprint.debut} au {sprint.fin}</p>
                                 </div>
                              </div>
                              <div className="flex items-center gap-4">
                                 <Badge className={`text-[9px] font-black uppercase tracking-widest ${
                                   sprint.statut === 'termine' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'
                                 }`}>
                                    {sprint.statut}
                                 </Badge>
                                 <span className="text-sm font-black text-[#0F172A]">{sprint.progression}%</span>
                              </div>
                           </div>
                         ))}
                      </div>
                   </section>
                 )}
              </div>

              {/* Right Column: Members & Milestones */}
              <div className="lg:col-span-5 space-y-10">
                 
                 {/* Team Section */}
                 <section className="space-y-6">
                    <div className="flex justify-between items-center">
                       <h3 className="text-xs font-black text-slate-300 uppercase tracking-[0.2em]">👥 ÉQUIPE ASSIGNÉE</h3>
                       <Badge className="bg-slate-100 text-slate-500 border-none font-bold text-[9px]">{projectMembers.length} Membres</Badge>
                    </div>
                    <div className="grid grid-cols-1 gap-3">
                       {projectMembers.map((member: any) => (
                         <div key={member.id} className="flex items-center justify-between bg-slate-50 p-4 rounded-2xl border border-slate-100 hover:bg-white hover:shadow-sm transition-all group">
                            <div className="flex items-center gap-4">
                               <div 
                                 className="size-10 rounded-xl flex items-center justify-center text-white font-black text-xs shadow-inner"
                                 style={{ backgroundColor: member.couleur }}
                               >
                                  {member.initiales}
                               </div>
                               <div>
                                  <p className="text-sm font-black text-[#0F172A] group-hover:text-[#06B6D4] transition-colors">{member.nom}</p>
                                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{member.specialite}</p>
                               </div>
                            </div>
                            <ChevronRight size={16} className="text-slate-200 group-hover:text-[#06B6D4] transition-all" />
                         </div>
                       ))}
                    </div>
                 </section>

                 {/* Milestones Section */}
                 <section className="space-y-6">
                    <h3 className="text-xs font-black text-slate-300 uppercase tracking-[0.2em]">🏁 JALONS & LIVRABLES</h3>
                    <div className="space-y-6 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
                       {project.jalons?.map((jalon: any) => (
                         <div key={jalon.id} className="relative pl-10">
                            <div className={`absolute left-0 top-1 size-6 rounded-full border-[4px] border-white z-10 shadow-sm flex items-center justify-center ${jalon.atteint ? 'bg-emerald-500' : 'bg-slate-200'}`}>
                               {jalon.atteint && <CheckCircle2 size={10} className="text-white" />}
                            </div>
                            <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-3">
                               <div className="flex justify-between items-start">
                                  <h4 className={`text-sm font-black ${jalon.atteint ? 'text-[#0F172A]' : 'text-slate-400'}`}>{jalon.nom}</h4>
                                  <span className="text-[9px] font-black text-slate-300 uppercase">{jalon.date}</span>
                               </div>
                               <div className="flex flex-wrap gap-1.5">
                                  {jalon.livrables?.map((l: string, li: number) => (
                                    <span key={li} className="text-[8px] font-black px-2 py-0.5 bg-slate-50 text-slate-400 rounded-full border border-slate-100 uppercase">
                                       {l}
                                    </span>
                                  ))}
                               </div>
                            </div>
                         </div>
                       ))}
                    </div>
                 </section>

                 {/* Risks Badge (if any) */}
                 {project.risques?.length > 0 && (
                    <section className="bg-rose-50 border border-rose-100 p-6 rounded-[2.5rem] space-y-4">
                       <h3 className="text-xs font-black text-rose-500 uppercase tracking-[0.2em] flex items-center gap-2">
                         <Zap size={14} /> RISQUES IDENTIFIÉS
                       </h3>
                       <div className="space-y-2">
                          {project.risques.map((r: any, ri: number) => (
                            <div key={ri} className="flex items-center gap-3 text-xs font-bold text-rose-700">
                               <ArrowRight size={12} />
                               <span>{r}</span>
                            </div>
                          ))}
                       </div>
                    </section>
                 )}
              </div>
           </div>
        </div>

        {/* Footer Actions */}
        <div className="p-8 bg-slate-50 border-t border-slate-100 flex gap-4">
           <button 
             onClick={onClose}
             className="flex-1 py-4 bg-white text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-slate-100 hover:bg-white/50 transition-all"
           >
              Fermer
           </button>
           <button 
             className="flex-[2] py-4 bg-[#0F172A] text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
           >
              <ArrowRight size={16} /> Accéder à la gestion complète
           </button>
        </div>
      </motion.div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #E2E8F0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #CBD5E1;
        }
      `}</style>
    </div>
  )
}

export default ProjectDetailModal
