"use client"

import React, { useState } from "react"
import { 
  Users, CheckCircle2, AlertTriangle, Clock,
  Calendar, MessageSquare, Activity, Check, X, Eye, Zap,
  ArrowRight, BarChart3, ChevronRight
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useAppData } from "@/context/AppDataContext"
import { motion, AnimatePresence } from "framer-motion"
import { differenceInDays } from "date-fns"
import confetti from "canvas-confetti"
import ProjectDetailModal from "@/components/projects/ProjectDetailModal"

const TEAM_LEAD_ID = 'm1'

const TeamLeadDashboard = () => {
  const { appData, addNotification, addMeeting, updateTache, addMessage } = useAppData()
  const [selectedLivrable, setSelectedLivrable] = useState<any>(null)
  const [activeTab, setActiveTab] = useState<'equipe' | 'taches' | 'livrables'>('equipe')
  const [selectedProject, setSelectedProject] = useState<any>(null)

  const teamLead = appData.membres.find((m: any) => m.id === TEAM_LEAD_ID)
  const developers = appData.membres.filter((m: any) => m.role === 'developpeur')

  // Stats based on all tasks
  const allTasks = appData.taches
  const myTasks = appData.taches.filter((t: any) => t.assignee_id === TEAM_LEAD_ID)
  const teamTasks = appData.taches.filter((t: any) =>
    developers.some((d: any) => d.id === t.assignee_id)
  )

  const stats = {
    totalTaches: teamTasks.length,
    enCours: teamTasks.filter((t: any) => t.statut === 'in_progress').length,
    enRevue: teamTasks.filter((t: any) => t.statut === 'review').length,
    terminees: teamTasks.filter((t: any) => t.statut === 'done').length,
  }
  const efficacite = stats.totalTaches > 0 ? Math.round((stats.terminees / stats.totalTaches) * 100) : 0

  const livrablesEnAttente = appData.taches.filter((t: any) =>
    t.livrable && t.livrable.statut === 'en_attente'
  )

  const handleInviteMeeting = (member: any) => {
    const blockedTask = appData.taches.find((t: any) =>
      t.assignee_id === member.id && (t.statut === 'in_progress' || t.statut === 'todo')
    )
    const message = `Bonjour ${member.prenom}, j'ai remarqué que votre activité est en pause depuis quelques jours. Je souhaite organiser une réunion rapide pour identifier les obstacles. Êtes-vous disponible maintenant ?`

    addMeeting({
      id: `mtg${Date.now()}`,
      avec: member.id,
      organise_par: TEAM_LEAD_ID,
      date: new Date().toISOString(),
      statut: 'pending',
      message
    })
    addNotification({
      pour: member.id,
      type: 'invitation_reunion',
      titre: '📅 Session Corrective Demandée',
      message,
      date: new Date().toISOString(),
      lu: false
    })
    alert(`📅 Invitation envoyée à ${member.nom}`)
  }

  const handleOpenChat = (member: any) => {
    addMessage({
      de: TEAM_LEAD_ID,
      a: member.id,
      contenu: `Bonjour ${member.prenom}, comment avance ton travail ?`,
      date: new Date().toISOString(),
      lu: false
    })
    alert(`💬 Message ouvert avec ${member.nom}`)
  }

  const handleValidateLivrable = (task: any, status: 'valide' | 'rejete') => {
    updateTache(task.id, {
      statut: status === 'valide' ? 'done' : 'in_progress',
      livrable: { ...task.livrable, statut: status }
    })
    addNotification({
      pour: task.assignee_id,
      type: status === 'valide' ? 'livrable_valide' : 'livrable_rejete',
      titre: status === 'valide' ? '✅ Livrable Validé' : '❌ Livrable Rejeté',
      message: status === 'valide'
        ? `Votre travail sur "${task.nom}" a été approuvé. Félicitations !`
        : `Votre livrable pour "${task.nom}" a été rejeté. Merci de corriger.`,
      date: new Date().toISOString()
    })
    if (status === 'valide') confetti()
    setSelectedLivrable(null)
  }

  const handleAdvanceMyTask = (task: any) => {
    if (task.statut === 'todo') {
      updateTache(task.id, { statut: 'in_progress' })
      addNotification({
        pour: 'manager1',
        type: 'tache_avancee',
        titre: '📋 Tâche commencée',
        message: `${teamLead?.prenom} a commencé "${task.nom}"`,
        date: new Date().toISOString(),
        lu: false
      })
    } else if (task.statut === 'in_progress') {
      updateTache(task.id, { statut: 'review' })
      addNotification({
        pour: 'manager1',
        type: 'tache_avancee',
        titre: '📋 Tâche soumise en revue',
        message: `${teamLead?.prenom} a soumis "${task.nom}" pour validation`,
        date: new Date().toISOString(),
        lu: false
      })
    }
    alert(`✅ Tâche "${task.nom}" avancée !`)
  }

  const getStatusBadge = (statut: string) => {
    const map: Record<string, string> = {
      'todo': 'bg-slate-100 text-slate-600',
      'in_progress': 'bg-blue-50 text-blue-600',
      'review': 'bg-amber-50 text-amber-600',
      'done': 'bg-emerald-50 text-emerald-600'
    }
    const labels: Record<string, string> = {
      'todo': 'À faire', 'in_progress': 'En cours', 'review': 'En revue', 'done': 'Terminé'
    }
    return { cls: map[statut] || 'bg-slate-100 text-slate-600', label: labels[statut] || statut }
  }

  const getPriorityBg = (p: string) => p === 'urgent' ? 'border-l-red-500' : p === 'normal' ? 'border-l-blue-400' : 'border-l-emerald-400'

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-[#0F172A] tracking-tight">Supervision Équipe — Aziz 👋</h1>
          <div className="flex items-center gap-2">
            <Badge className="bg-[#06B6D4] text-white border-none font-bold px-3 py-1">COORDINATEUR TECHNIQUE</Badge>
            <span className="text-slate-400 text-sm font-medium italic">Veille sur la qualité et les délais du projet SMA</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-emerald-50 text-emerald-600 px-4 py-2 rounded-2xl border border-emerald-100 flex items-center gap-2">
            <Zap size={16} /><span className="text-xs font-black uppercase tracking-widest">IA Active</span>
          </div>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'TÂCHES ÉQUIPE', value: stats.totalTaches, color: 'text-slate-700' },
          { label: 'EN COURS', value: stats.enCours, color: 'text-blue-600' },
          { label: 'EN REVUE', value: stats.enRevue, color: 'text-amber-600' },
          { label: 'TERMINÉES', value: stats.terminees, color: 'text-emerald-600' },
        ].map((s, i) => (
          <div key={i} className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex flex-col items-center justify-center">
            <p className={`text-3xl font-black ${s.color}`}>{s.value}</p>
            <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest mt-1 text-center">{s.label}</p>
          </div>
        ))}
        <div className="bg-gradient-to-br from-[#06B6D4] to-indigo-600 rounded-3xl p-6 shadow-lg shadow-cyan-100 flex flex-col items-center justify-center text-white">
          <p className="text-3xl font-black">{efficacite}%</p>
          <p className="text-[9px] font-black opacity-80 uppercase tracking-widest mt-1">EFFICACITÉ</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 rounded-2xl p-1 w-fit">
        {[
          { id: 'equipe', label: '👥 Mon Équipe' },
          { id: 'taches', label: '📋 Mes Tâches' },
          { id: 'livrables', label: `📦 Livrables (${livrablesEnAttente.length})` }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
              activeTab === tab.id ? 'bg-white text-[#06B6D4] shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">

        {/* TAB: Mon Équipe */}
        {activeTab === 'equipe' && (
          <motion.div key="equipe" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {developers.map((member: any) => {
              const daysInactive = member.derniere_activite
                ? differenceInDays(new Date(), new Date(member.derniere_activite))
                : 0
              const isDelayed = daysInactive >= 2
              const memberTasks = appData.taches.filter((t: any) => t.assignee_id === member.id)
              const activeTasks = memberTasks.filter((t: any) => ['todo', 'in_progress', 'review'].includes(t.statut))
              const currentTask = memberTasks.find((t: any) => t.statut === 'in_progress') || memberTasks.find((t: any) => t.statut === 'todo')
              const currentProject = currentTask ? appData.projets.find((p: any) => p.id === currentTask.projet_id) : null
              const workloadPct = Math.min(100, (activeTasks.length / 5) * 100)
              const workloadLabel = workloadPct < 40 ? 'Libre' : workloadPct < 80 ? 'Modéré' : 'Surchargé'
              const workloadColor = workloadPct < 40 ? 'bg-emerald-500' : workloadPct < 80 ? 'bg-orange-400' : 'bg-red-500'
              const { cls: statusCls, label: statusLabel } = getStatusBadge(currentTask?.statut || 'todo')

              return (
                <motion.div
                  key={member.id}
                  whileHover={{ y: -3 }}
                  className={`bg-white rounded-[2rem] border-2 p-6 transition-all ${
                    isDelayed ? 'border-l-[5px] border-l-rose-500 border-t-rose-50 border-r-rose-50 border-b-rose-50 bg-rose-50/20' : 'border-transparent shadow-sm'
                  }`}
                >
                  {/* Member Header */}
                  <div className="flex justify-between items-start mb-5">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <div
                          className="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-base font-black shadow-lg"
                          style={{ backgroundColor: member.couleur }}
                        >
                          {member.initiales}
                        </div>
                        <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${member.actif ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                      </div>
                      <div>
                        <p className="font-black text-[#0F172A] text-sm">{member.nom}</p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[10px] text-slate-400 font-bold uppercase">{member.specialite}</span>
                          <span className="w-1 h-1 rounded-full bg-slate-300" />
                          <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-500">{member.grade}</span>
                        </div>
                      </div>
                    </div>
                    {isDelayed && (
                      <Badge className="bg-rose-500 text-white border-none text-[8px] font-black animate-pulse shrink-0">
                        ⚠️ INACTIF {daysInactive}J
                      </Badge>
                    )}
                  </div>

                  {/* Current Task */}
                  {currentTask ? (
                    <div className={`rounded-xl p-3 border mb-4 ${statusCls.includes('blue') ? 'bg-blue-50 border-blue-100' : statusCls.includes('amber') ? 'bg-amber-50 border-amber-100' : 'bg-slate-50 border-slate-100'}`}>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Tâche actuelle</p>
                      <p className="text-xs font-black text-[#0F172A] leading-tight truncate">{currentTask.nom}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span 
                          onClick={() => currentProject && setSelectedProject(currentProject)}
                          className="text-[9px] text-slate-400 hover:text-[#06B6D4] cursor-pointer transition-colors"
                        >
                          {currentProject?.nom || 'Projet'}
                        </span>
                        <span className={`text-[8px] font-black px-1.5 py-0.5 rounded-full ${statusCls}`}>{statusLabel}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl p-3 bg-slate-50 border border-slate-100 mb-4">
                      <p className="text-xs text-slate-400 font-medium">Aucune tâche active</p>
                    </div>
                  )}

                  {/* Last Activity */}
                  <p className={`text-xs font-bold mb-3 ${isDelayed ? 'text-rose-500' : 'text-slate-500'}`}>
                    {isDelayed ? `⚠️ Inactif depuis ${daysInactive} jours` : '🟢 Actif récemment'}
                  </p>

                  {/* Workload Bar */}
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Charge de travail</span>
                      <span className="text-[9px] font-black text-slate-600">{workloadLabel} — {activeTasks.length} tâches</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${workloadPct}%` }} className={`h-full rounded-full ${workloadColor}`} />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleOpenChat(member)}
                      className="flex-1 py-2.5 bg-slate-100 text-slate-600 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-[#06B6D4] hover:text-white transition-all flex items-center justify-center gap-1.5"
                    >
                      <MessageSquare size={12} /> Message
                    </button>
                    {isDelayed && (
                      <button
                        onClick={() => handleInviteMeeting(member)}
                        className="flex-1 py-2.5 bg-rose-500 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-rose-600 transition-all flex items-center justify-center gap-1.5"
                      >
                        <Calendar size={12} /> Réunion
                      </button>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </motion.div>
        )}

        {/* TAB: Mes Tâches */}
        {activeTab === 'taches' && (
          <motion.div key="taches" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-3">
            {myTasks.length === 0 ? (
              <div className="bg-white rounded-3xl p-16 text-center border border-slate-100">
                <CheckCircle2 size={48} className="text-slate-200 mx-auto mb-4" />
                <p className="text-slate-400 font-black uppercase tracking-widest text-sm">Aucune tâche assignée</p>
              </div>
            ) : myTasks.map((task: any) => {
              const projet = appData.projets.find((p: any) => p.id === task.projet_id)
              const { cls: statusCls, label: statusLabel } = getStatusBadge(task.statut)
              const dl = new Date(task.deadline)
              const daysLeft = differenceInDays(dl, new Date())
              const dlColor = daysLeft < 2 ? 'text-red-500' : daysLeft < 5 ? 'text-orange-500' : 'text-emerald-500'
              const priorityBorder = getPriorityBg(task.priorite)

              return (
                <div key={task.id} className={`bg-white rounded-2xl border-l-4 ${priorityBorder} border border-slate-100 p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition-all`}>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase ${task.priorite === 'urgent' ? 'bg-red-50 text-red-600' : task.priorite === 'normal' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}`}>{task.priorite}</span>
                      <span className={`text-[8px] font-black px-2 py-0.5 rounded-full ${statusCls}`}>{statusLabel}</span>
                      <span className={`text-[9px] font-bold ml-auto ${dlColor}`}>{task.deadline}</span>
                    </div>
                    <p className="font-black text-[#0F172A] text-sm truncate">{task.nom}</p>
                    <p className="text-[10px] text-teal-600 font-medium mt-0.5">{projet?.nom || 'Projet'}</p>
                  </div>
                  {task.statut !== 'done' && task.statut !== 'review' && (
                    <button
                      onClick={() => handleAdvanceMyTask(task)}
                      className="px-4 py-2 bg-[#06B6D4] text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:scale-105 transition-all flex items-center gap-1.5 shrink-0"
                    >
                      <ArrowRight size={12} /> Avancer
                    </button>
                  )}
                </div>
              )
            })}
          </motion.div>
        )}

        {/* TAB: Livrables */}
        {activeTab === 'livrables' && (
          <motion.div key="livrables" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
            {livrablesEnAttente.length === 0 ? (
              <div className="bg-white rounded-3xl p-16 text-center border border-slate-100">
                <CheckCircle2 size={48} className="text-emerald-200 mx-auto mb-4" />
                <p className="text-slate-400 font-black uppercase tracking-widest text-sm">Tous les livrables sont validés</p>
              </div>
            ) : livrablesEnAttente.map((task: any) => {
              const member = appData.membres.find((m: any) => m.id === task.assignee_id)
              return (
                <div key={task.id} className="bg-white rounded-2xl border border-slate-100 p-6 flex items-center gap-5 shadow-sm">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-sm shrink-0" style={{ backgroundColor: member?.couleur }}>
                    {member?.initiales}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-black text-[#0F172A] text-sm truncate">{task.nom}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{member?.nom} · {task.livrable?.temps_passe}h · {task.livrable?.langage}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => setSelectedLivrable(task)} className="px-4 py-2 bg-[#06B6D4]/10 text-[#06B6D4] rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-[#06B6D4] hover:text-white transition-all flex items-center gap-1.5">
                      <Eye size={12} /> Examiner
                    </button>
                    <button onClick={() => handleValidateLivrable(task, 'valide')} className="px-4 py-2 bg-emerald-500 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-emerald-600 transition-all flex items-center gap-1.5">
                      <Check size={12} /> Valider
                    </button>
                    <button onClick={() => handleValidateLivrable(task, 'rejete')} className="px-4 py-2 bg-rose-50 text-rose-500 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all flex items-center gap-1.5">
                      <X size={12} /> Rejeter
                    </button>
                  </div>
                </div>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Livrable Review Modal */}
      <AnimatePresence>
        {selectedLivrable && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-[#0F172A]/80 backdrop-blur-md" onClick={() => setSelectedLivrable(null)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="bg-white w-full max-w-3xl rounded-[2.5rem] shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-7 border-b border-slate-100 flex justify-between items-center">
                <div>
                  <p className="text-[10px] font-black text-[#06B6D4] uppercase tracking-widest mb-1">REVUE LIVRABLE</p>
                  <h3 className="text-xl font-black text-[#0F172A]">{selectedLivrable.nom}</h3>
                </div>
                <button onClick={() => setSelectedLivrable(null)} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400"><X size={22} /></button>
              </div>
              <div className="p-8 flex-1 overflow-y-auto space-y-6">
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: 'Développeur', value: appData.membres.find((m: any) => m.id === selectedLivrable.assignee_id)?.nom },
                    { label: 'Temps passé', value: `${selectedLivrable.livrable.temps_passe}h` },
                    { label: 'Langage', value: selectedLivrable.livrable.langage }
                  ].map((info, i) => (
                    <div key={i} className="bg-slate-50 p-4 rounded-2xl">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{info.label}</p>
                      <p className="font-bold text-[#0F172A] text-sm">{info.value}</p>
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Description</p>
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                    <p className="text-sm text-[#0F172A] font-medium leading-relaxed">{selectedLivrable.livrable.description}</p>
                  </div>
                </div>
                {selectedLivrable.livrable.code && (
                  <div className="bg-[#0F172A] rounded-2xl p-6">
                    <div className="flex gap-2 mb-3">
                      {['#EF4444', '#F59E0B', '#10B981'].map(c => <div key={c} className="w-3 h-3 rounded-full" style={{ backgroundColor: c }} />)}
                    </div>
                    <pre className="text-indigo-200 font-mono text-xs overflow-x-auto"><code>{selectedLivrable.livrable.code}</code></pre>
                  </div>
                )}
              </div>
              <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-3">
                <button onClick={() => handleValidateLivrable(selectedLivrable, 'rejete')} className="flex-1 py-4 bg-white border border-rose-100 text-rose-500 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all flex items-center justify-center gap-2">
                  <X size={14} /> Rejeter
                </button>
                <button onClick={() => handleValidateLivrable(selectedLivrable, 'valide')} className="flex-[2] py-4 bg-[#10B981] text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-[1.02] transition-all flex items-center justify-center gap-2">
                  <Check size={14} /> Valider le Travail
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedProject && (
          <ProjectDetailModal 
            project={selectedProject}
            appData={appData}
            onClose={() => setSelectedProject(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

export default TeamLeadDashboard
