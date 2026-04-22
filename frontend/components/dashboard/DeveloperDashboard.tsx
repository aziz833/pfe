"use client"

import React, { useState, useEffect, useRef } from "react"
import { 
  CheckCircle2, Clock, Play, Send, HelpCircle, 
  ChevronRight, ListTodo, Code2, AlertTriangle, Check, Zap,
  X, MessageSquare, Flame, BarChart2, Calendar, Eye, 
  MoreHorizontal, ArrowRight, User, Hash, Info
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useAppData } from "@/context/AppDataContext"
import { motion, AnimatePresence } from "framer-motion"
import confetti from "canvas-confetti"
import ProjectDetailModal from "@/components/projects/ProjectDetailModal"

const DeveloperDashboard = () => {
  const { appData, updateTache, addNotification, addMessage } = useAppData()
  const [selectedTask, setSelectedTask] = useState<any>(null)
  const [showAdvanceModal, setShowAdvanceModal] = useState(false)
  const [showLivrableModal, setShowLivrableModal] = useState(false)
  const [showDetailsPanel, setShowDetailsPanel] = useState(false)
  const [showHelpModal, setShowHelpModal] = useState(false)
  const [advanceDescription, setAdvanceDescription] = useState("")
  const [selectedProject, setSelectedProject] = useState<any>(null)

  // Get current user from localStorage
  const [currentUser, setCurrentUser] = useState<any>(null)
  
  useEffect(() => {
    const user = localStorage.getItem('sma_user')
    if (user) {
      setCurrentUser(JSON.parse(user))
    }
  }, [])

  if (!currentUser) return <div className="p-10 text-center font-bold text-slate-400">Chargement...</div>

  const myTasks = appData.taches.filter((t: any) => t.assignee_id === currentUser.id)

  // Stats calculation
  const todoCount = myTasks.filter((t: any) => t.statut === 'todo').length
  const inProgressCount = myTasks.filter((t: any) => t.statut === 'in_progress').length
  const reviewCount = myTasks.filter((t: any) => t.statut === 'review').length
  const doneCount = myTasks.filter((t: any) => t.statut === 'done').length
  const total = myTasks.length
  const efficacite = total > 0 ? Math.round((doneCount / total) * 100) : 0

  // Sorting tasks: urgent first, then by deadline closest
  const sortedTasks = [...myTasks].sort((a, b) => {
    if (a.priorite === 'urgent' && b.priorite !== 'urgent') return -1
    if (a.priorite !== 'urgent' && b.priorite === 'urgent') return 1
    return new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
  })

  const handleAvancer = (task: any) => {
    if (task.statut === 'todo') {
      updateTache(task.id, { statut: 'in_progress' })
      addNotification({
        pour: 'm1',
        type: 'tache_avancee',
        titre: '📋 Tâche démarrée',
        message: `${currentUser.prenom} a commencé "${task.nom}"`,
        date: new Date().toISOString(),
        lu: false
      })
      alert(`✅ "${task.nom}" — En cours !`)
    }
    else if (task.statut === 'in_progress') {
      setSelectedTask(task)
      setAdvanceDescription("")
      setShowAdvanceModal(true)
    }
    else if (task.statut === 'review') {
      setSelectedTask(task)
      setShowLivrableModal(true)
    }
  }

  const launchConfetti = () => {
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#06B6D4', '#10B981', '#3B82F6']
    })
  }

  const getEfficaciteColor = (val: number) => {
    if (val > 70) return "#10B981" // green
    if (val >= 40) return "#F59E0B" // orange
    return "#EF4444" // red
  }

  return (
    <div className="space-y-8 pb-20">
      {/* Header & Stats Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard title="À FAIRE" value={todoCount} icon={<ListTodo size={20} />} color="text-slate-400" />
          <StatCard title="EN COURS" value={inProgressCount} icon={<Zap size={20} />} color="text-blue-500" />
          <StatCard title="EN REVUE" value={reviewCount} icon={<Clock size={20} />} color="text-orange-500" />
          <StatCard title="TERMINÉ" value={doneCount} icon={<CheckCircle2 size={20} />} color="text-emerald-500" />
        </div>
        <div className="lg:col-span-4 bg-white rounded-[2.5rem] p-6 border border-slate-100 flex items-center justify-center gap-8 shadow-sm">
          <div className="relative size-32">
            <svg className="size-full" viewBox="0 0 36 36">
              <path
                className="text-slate-100"
                strokeWidth="3"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                strokeWidth="3"
                strokeDasharray={`${efficacite}, 100`}
                strokeLinecap="round"
                stroke={getEfficaciteColor(efficacite)}
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-black text-[#0F172A]">{efficacite}%</span>
            </div>
          </div>
          <div className="text-left">
            <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest leading-none mb-1">EFFICACITÉ</p>
            <p className="text-xs font-bold text-slate-500 leading-tight">Progression<br/>du sprint</p>
          </div>
        </div>
      </div>

      {/* Mes Tâches du Jour */}
      <section className="space-y-6">
        <div className="flex items-center justify-between px-2">
           <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
             <ListTodo size={16} /> 📋 MES TÂCHES DU JOUR
           </h2>
           <Badge variant="outline" className="border-slate-200 text-slate-400 text-[10px] font-bold">{myTasks.length} TÂCHES AU TOTAL</Badge>
        </div>

        {myTasks.length === 0 ? (
          <div className="bg-white rounded-[3rem] py-20 px-10 text-center border-2 border-dashed border-slate-100 shadow-sm">
             <div className="size-20 bg-slate-50 rounded-[2rem] flex items-center justify-center text-slate-300 mx-auto mb-6">
                <ListTodo size={40} />
             </div>
             <h3 className="text-xl font-black text-[#0F172A] mb-2">Aucune tâche assignée pour le moment</h3>
             <p className="text-sm text-slate-400 mb-8 max-w-md mx-auto">Contactez votre Team Lead pour obtenir des tâches et commencer à contribuer aux projets.</p>
             <button 
               onClick={() => (window as any).location.href = '/messages'}
               className="px-8 py-4 bg-[#06B6D4] text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl shadow-cyan-100 hover:scale-105 transition-all flex items-center gap-2 mx-auto"
             >
                <MessageSquare size={16} /> 💬 Contacter Aziz Benrejeb
             </button>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedTasks.map(task => (
              <TaskRow 
                key={task.id} 
                task={task} 
                appData={appData}
                onAvancer={() => handleAvancer(task)}
                onDetails={() => { setSelectedTask(task); setShowDetailsPanel(true); }}
                onHelp={() => { setSelectedTask(task); setShowHelpModal(true); }}
                onProjectClick={(p: any) => setSelectedProject(p)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Modals & Panels */}
      <AnimatePresence>
        {showAdvanceModal && selectedTask && (
          <AdvanceModal 
            task={selectedTask}
            description={advanceDescription}
            setDescription={setAdvanceDescription}
            onClose={() => setShowAdvanceModal(false)}
            onConfirm={() => {
              updateTache(selectedTask.id, { statut: 'review' })
              addNotification({
                pour: 'm1',
                type: 'review_demande',
                titre: '👁 Tâche prête pour revue',
                message: `${currentUser.prenom}: "${selectedTask.nom}" est prête pour revue`,
                date: new Date().toISOString(),
                lu: false
              })
              alert('✅ Tâche soumise pour revue !')
              setShowAdvanceModal(false)
            }}
          />
        )}

        {showLivrableModal && selectedTask && (
          <LivrableModal 
            task={selectedTask}
            onClose={() => setShowLivrableModal(false)}
            onSubmit={(livrableData: any) => {
              const livrable = {
                ...livrableData,
                date_soumission: new Date().toISOString(),
                statut: 'en_attente'
              }
              updateTache(selectedTask.id, { livrable, statut: 'review' })
              addNotification({
                pour: 'm1', 
                type: 'livrable_soumis',
                titre: '📦 Nouveau livrable à valider',
                message: `${currentUser.prenom} a soumis "${selectedTask.nom}"`,
                date: new Date().toISOString(),
                lu: false
              })
              addNotification({
                pour: 'manager1',
                type: 'livrable_soumis',
                titre: '📦 Livrable soumis par ' + currentUser.prenom,
                message: `"${selectedTask.nom}" — en attente validation Team Lead`,
                date: new Date().toISOString(),
                lu: false
              })
              launchConfetti()
              alert('🎉 Livrable soumis ! En attente de validation.')
              setShowLivrableModal(false)
            }}
          />
        )}

        {showHelpModal && selectedTask && (
          <HelpModal 
            task={selectedTask}
            onClose={() => setShowHelpModal(false)}
            onSubmit={(helpData: any) => {
              addMessage({
                de: currentUser.id,
                a: 'm1',
                contenu: `🆘 Aide requise: "${selectedTask.nom}"\n${helpData.problem}`,
                date: new Date().toISOString()
              })
              addNotification({
                pour: 'm1',
                type: 'demande_aide',
                titre: `🆘 ${currentUser.prenom} demande de l'aide`,
                message: `Tâche: "${selectedTask.nom}" — ${helpData.problem.substring(0, 60)}...`,
                date: new Date().toISOString(),
                lu: false
              })
              alert('✅ Message envoyé à Aziz Benrejeb !')
              setShowHelpModal(false)
            }}
          />
        )}

        {showDetailsPanel && selectedTask && (
          <DetailsPanel 
            task={selectedTask}
            appData={appData}
            onClose={() => setShowDetailsPanel(false)}
            onSoumettreLivrable={() => { setShowDetailsPanel(false); setShowLivrableModal(true); }}
            onDemanderAide={() => { setShowDetailsPanel(false); setShowHelpModal(true); }}
            onUpdateSousTache={(stId: string, updates: any) => updateTache(selectedTask.id, {
               sous_taches: selectedTask.sous_taches.map((st: any) => st.id === stId ? { ...st, ...updates } : st)
            })}
            onAddCommentaire={(text: string) => {
               const newComment = { auteur: currentUser.prenom, texte: text, date: new Date().toLocaleDateString('fr-FR') }
               updateTache(selectedTask.id, {
                  commentaires: [...(selectedTask.commentaires || []), newComment]
               })
            }}
          />
        )}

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

const StatCard = ({ title, value, icon, color }: any) => (
  <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center justify-center group hover:shadow-md transition-all">
    <div className={`size-10 rounded-2xl bg-slate-50 ${color} flex items-center justify-center mb-4`}>
       {icon}
    </div>
    <p className="text-2xl font-black text-[#0F172A] leading-none mb-1">{value}</p>
    <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">{title}</p>
  </div>
)

const TaskRow = ({ task, appData, onAvancer, onDetails, onHelp, onProjectClick }: any) => {
  const projet = appData.projets.find((p: any) => p.id === task.projet_id)
  const doneSubtasks = task.sous_taches?.filter((st: any) => st.fait).length || 0
  const totalSubtasks = task.sous_taches?.length || 0
  
  const priorityColor = task.priorite === 'urgent' ? '#EF4444' : task.priorite === 'normal' ? '#F59E0B' : '#10B981'
  const priorityLabel = task.priorite === 'urgent' ? '🔴 URGENT' : task.priorite === 'normal' ? '🟡 NORMAL' : '🟢 LOW'
  const priorityBg = task.priorite === 'urgent' ? 'bg-rose-50 text-rose-600' : task.priorite === 'normal' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'

  const statusLabel = {
    'todo': 'À FAIRE', 'in_progress': 'EN COURS', 'review': 'EN REVUE', 'done': 'TERMINÉ'
  }[task.statut as string] || task.statut

  const statusBg = {
    'todo': 'bg-slate-100 text-slate-500', 
    'in_progress': 'bg-blue-50 text-blue-600', 
    'review': 'bg-amber-50 text-amber-600', 
    'done': 'bg-emerald-50 text-emerald-600'
  }[task.statut as string] || 'bg-slate-100'

  const getDeadlineBadge = () => {
    const daysLeft = Math.ceil((new Date(task.deadline).getTime() - new Date().getTime()) / 86400000)
    if (daysLeft < 0) return <span className="bg-rose-50 text-rose-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-rose-100">EN RETARD</span>
    if (daysLeft === 0) return <span className="bg-rose-50 text-rose-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-rose-100">Aujourd'hui !</span>
    if (daysLeft === 1) return <span className="bg-rose-50 text-rose-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-rose-100">Demain !</span>
    if (daysLeft <= 3) return <span className="bg-amber-50 text-amber-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-amber-100">Dans {daysLeft}j ⚠️</span>
    return <span className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-100">Dans {daysLeft}j</span>
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition-all flex flex-col space-y-4"
      style={{ borderLeft: `4px solid ${priorityColor}` }}
    >
      <div className="flex justify-between items-center">
         <div className="flex items-center gap-3">
            <Badge className={`${priorityBg} border-none font-black text-[9px] uppercase px-2 py-0.5 tracking-widest`}>{priorityLabel}</Badge>
            <Badge className={`${statusBg} border-none font-black text-[9px] uppercase px-2 py-0.5 tracking-widest`}>{statusLabel}</Badge>
         </div>
         {getDeadlineBadge()}
      </div>

      <div>
         <h4 className="text-[17px] font-black text-[#0F172A] mb-1">{task.nom}</h4>
         <p 
           onClick={() => projet && onProjectClick(projet)}
           className="text-sm font-bold text-[#06B6D4] cursor-pointer hover:underline"
         >
           {projet?.nom || 'Projet inconnu'}
         </p>
      </div>

      {totalSubtasks > 0 && (
        <div className="space-y-2">
           <div className="flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <span>PROGRESSION</span>
              <span>{doneSubtasks}/{totalSubtasks} sous-tâches</span>
           </div>
           <div className="h-1.5 bg-slate-50 rounded-full overflow-hidden border border-slate-100">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${(doneSubtasks/totalSubtasks)*100}%` }}
                className="h-full bg-[#06B6D4]"
              />
           </div>
        </div>
      )}

      <div className="flex gap-3 pt-2">
         {task.statut !== 'done' && (
           <button 
             onClick={onAvancer}
             className="flex-1 h-[42px] bg-[#06B6D4] text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-cyan-100 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
           >
              <ArrowRight size={14} /> {task.statut === 'todo' ? "Démarrer" : task.statut === 'in_progress' ? "Avancer" : "Modifier Livrable"}
           </button>
         )}
         <button 
           onClick={onDetails}
           className="px-6 h-[42px] border-2 border-slate-100 text-slate-400 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 hover:text-slate-600 transition-all flex items-center justify-center gap-2"
         >
            <Eye size={14} /> Détails
         </button>
         {task.statut !== 'done' && (
           <button 
             onClick={onHelp}
             className="px-6 h-[42px] border-2 border-rose-100 text-rose-500 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-50 transition-all flex items-center justify-center gap-2"
           >
              <HelpCircle size={14} /> Aide
           </button>
         )}
      </div>
    </motion.div>
  )
}

const AdvanceModal = ({ task, description, setDescription, onClose, onConfirm }: any) => (
  <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
    <div className="absolute inset-0 bg-[#0F172A]/80 backdrop-blur-md" onClick={onClose} />
    <motion.div 
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      className="bg-white w-full max-w-[480px] rounded-[2.5rem] shadow-2xl relative overflow-hidden"
    >
      <div className="p-8 border-b border-slate-100 flex justify-between items-center">
         <div>
            <p className="text-[10px] font-black text-[#06B6D4] uppercase tracking-widest mb-1">MISE À JOUR D'AVANCEMENT</p>
            <h3 className="text-xl font-black text-[#0F172A] truncate">📋 {task.nom}</h3>
         </div>
         <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-xl text-slate-400"><X size={20} /></button>
      </div>
      <div className="p-8 space-y-6">
         <div className="space-y-3">
            <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Décrivez votre avancement *</label>
            <textarea 
               className="w-full h-32 rounded-2xl border-2 border-slate-100 bg-white p-5 text-sm font-bold text-[#0F172A] focus:ring-4 focus:ring-cyan-50 focus:border-[#06B6D4] transition-all resize-none"
               placeholder="Ex: J'ai terminé l'implémentation de l'API, les tests passent..."
               value={description}
               onChange={e => setDescription(e.target.value)}
            />
         </div>
         <div className="flex gap-4">
            <button onClick={onClose} className="flex-1 py-4 bg-slate-50 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all">Annuler</button>
            <button 
              disabled={description.length < 10}
              onClick={onConfirm}
              className="flex-[2] py-4 bg-[#06B6D4] text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-cyan-100 disabled:opacity-50 hover:scale-[1.02] active:scale-95 transition-all"
            >
               ✅ Soumettre pour revue
            </button>
         </div>
      </div>
    </motion.div>
  </div>
)

const LivrableModal = ({ task, onClose, onSubmit }: any) => {
  const [desc, setDesc] = useState("")
  const [includeCode, setIncludeCode] = useState(false)
  const [code, setCode] = useState("")
  const [langage, setLangage] = useState("JavaScript")
  const [heures, setHeures] = useState("2")
  const [checks, setChecks] = useState([false, false, false])

  const canSubmit = desc.length > 20 && checks.every(c => c)

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#0F172A]/80 backdrop-blur-md" onClick={onClose} />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white w-full max-w-[560px] rounded-[3rem] shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
           <div>
              <p className="text-[10px] font-black text-[#06B6D4] uppercase tracking-widest mb-1 font-sans">DÉPÔT DE LIVRABLE</p>
              <h3 className="text-2xl font-black text-[#0F172A]">📤 Soumettre votre livrable</h3>
              <p className="text-sm font-bold text-[#06B6D4] mt-1">{task.nom}</p>
           </div>
           <button onClick={onClose} className="p-3 hover:bg-white rounded-2xl text-slate-400"><X size={24} /></button>
        </div>

        <div className="p-10 overflow-y-auto space-y-10 custom-scrollbar">
           {/* Section 1: Description */}
           <div className="space-y-4">
              <label className="text-[13px] font-black text-[#374151] uppercase tracking-widest flex items-center gap-2">
                 📝 Décrivez ce que vous avez réalisé *
              </label>
              <textarea 
                 rows={5}
                 className="w-full rounded-2xl border-[1.5px] border-slate-100 bg-white p-5 text-sm font-bold text-[#0F172A] focus:ring-4 focus:ring-cyan-50 focus:border-[#06B6D4] transition-all resize-none placeholder:text-slate-300"
                 placeholder={"Décrivez précisément votre travail:\n- Ce que vous avez implémenté\n- Comment vous avez testé\n- Difficultés rencontrées et solutions"}
                 value={desc}
                 onChange={e => setDesc(e.target.value)}
              />
           </div>

           {/* Section 2: Temps */}
           <div className="space-y-4">
              <label className="text-[13px] font-black text-[#374151] uppercase tracking-widest flex items-center gap-2">
                 ⏱ Temps passé
              </label>
              <div className="flex items-center gap-4">
                 <input 
                   type="number"
                   className="w-32 rounded-2xl border-[1.5px] border-slate-100 bg-white p-4 text-sm font-black text-[#0F172A] focus:border-[#06B6D4] transition-all"
                   value={heures}
                   onChange={e => setHeures(e.target.value)}
                 />
                 <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">heures de travail</span>
              </div>
           </div>

           {/* Section 3: Code Source */}
           <div className="space-y-4">
              <div className="flex items-center justify-between">
                 <label className="text-[13px] font-black text-[#374151] uppercase tracking-widest">Inclure du code source ?</label>
                 <button 
                   onClick={() => setIncludeCode(!includeCode)}
                   className={`w-14 h-8 rounded-full transition-all relative p-1 ${includeCode ? 'bg-[#06B6D4]' : 'bg-slate-200'}`}
                 >
                    <div className={`size-6 bg-white rounded-full transition-all ${includeCode ? 'translate-x-6' : 'translate-x-0'}`} />
                 </button>
              </div>

              {includeCode && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="space-y-4 overflow-hidden">
                   <select 
                     className="w-full rounded-2xl border-[1.5px] border-slate-100 bg-white p-4 text-sm font-black text-[#0F172A] focus:border-[#06B6D4]"
                     value={langage}
                     onChange={e => setLangage(e.target.value)}
                   >
                      <option>Python</option>
                      <option>JavaScript</option>
                      <option>React/JSX</option>
                      <option>TypeScript</option>
                      <option>CSS</option>
                      <option>HTML</option>
                      <option>Autre</option>
                   </select>
                   <div className="rounded-[2rem] bg-[#1E293B] p-6 border border-slate-700/50">
                      <textarea 
                        rows={6}
                        className="w-full bg-transparent border-none p-0 text-[#E2E8F0] font-mono text-sm focus:ring-0 placeholder:text-slate-600 resize-none"
                        placeholder="// Collez votre code ici..."
                        value={code}
                        onChange={e => setCode(e.target.value)}
                      />
                   </div>
                </motion.div>
              )}
           </div>

           {/* Section 4: Checklist */}
           <div className="space-y-4">
              <label className="text-[13px] font-black text-[#374151] uppercase tracking-widest">✅ Confirmation (tout cocher pour soumettre)</label>
              <div className="space-y-3">
                 {[
                   "J'ai testé mon travail et tout fonctionne",
                   "Le code est propre et commenté",
                   "La deadline est respectée"
                 ].map((text, i) => (
                   <div 
                     key={i} 
                     onClick={() => {
                       const newChecks = [...checks]
                       newChecks[i] = !newChecks[i]
                       setChecks(newChecks)
                     }}
                     className="flex items-center gap-4 bg-white p-5 rounded-2xl border-[1.5px] border-slate-100 cursor-pointer hover:border-cyan-200 transition-all"
                   >
                      <div className={`size-6 rounded-lg border-2 flex items-center justify-center transition-all ${checks[i] ? 'bg-[#06B6D4] border-[#06B6D4]' : 'bg-white border-slate-200'}`}>
                         {checks[i] && <Check size={14} className="text-white" />}
                      </div>
                      <span className={`text-sm font-bold ${checks[i] ? 'text-[#0F172A]' : 'text-slate-400'}`}>{text}</span>
                   </div>
                 ))}
              </div>
           </div>
        </div>

        <div className="p-10 bg-slate-50 border-t border-slate-100 flex gap-4">
           <button onClick={onClose} className="flex-1 py-4 bg-white text-slate-400 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-white/50">Annuler</button>
           <button 
             disabled={!canSubmit}
             onClick={() => onSubmit({ description: desc, code: includeCode ? code : null, langage: includeCode ? langage : null, temps_passe: parseInt(heures) || 0 })}
             className="flex-[2] py-4 bg-[#06B6D4] text-white rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-2xl shadow-cyan-200 disabled:opacity-50 hover:scale-[1.02] active:scale-95 transition-all"
           >
              📤 Soumettre au Team Lead
           </button>
        </div>
      </motion.div>
    </div>
  )
}

const HelpModal = ({ task, onClose, onSubmit }: any) => {
  const [problem, setProblem] = useState("")
  const [urgency, setUrgency] = useState("Normal ✅")

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#0F172A]/80 backdrop-blur-md" onClick={onClose} />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-white w-full max-w-[480px] rounded-[3rem] p-10 shadow-2xl relative"
      >
        <div className="size-16 rounded-[1.5rem] bg-rose-50 text-rose-500 flex items-center justify-center shadow-inner mb-6">
           <HelpCircle size={32} />
        </div>
        <h3 className="text-2xl font-black text-[#0F172A] mb-1">🆘 Demander de l'aide</h3>
        <p className="text-sm text-slate-400 font-bold uppercase tracking-tight mb-8">Tâche: {task.nom}</p>
        
        <div className="space-y-6">
           <div className="space-y-3">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Décrivez votre problème *</label>
              <textarea 
                 className="w-full h-36 rounded-2xl bg-white border-2 border-slate-100 p-5 text-sm font-bold text-[#0F172A] focus:border-rose-500 transition-all resize-none"
                 placeholder="Ex: Je bloque sur la configuration Docker, le port 8001 refuse de s'ouvrir..."
                 value={problem}
                 onChange={e => setProblem(e.target.value)}
              />
           </div>
           
           <div className="space-y-3">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Niveau d'urgence</label>
              <div className="flex gap-2">
                 {["Normal ✅", "Urgent ⚠️", "Très urgent 🚨"].map(opt => (
                   <button 
                     key={opt}
                     onClick={() => setUrgency(opt)}
                     className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-tight border transition-all ${urgency === opt ? 'bg-[#0F172A] text-white border-[#0F172A]' : 'bg-white text-slate-400 border-slate-100 hover:border-slate-300'}`}
                   >
                     {opt}
                   </button>
                 ))}
              </div>
           </div>
        </div>

        <div className="flex gap-4 mt-10">
           <button onClick={onClose} className="flex-1 py-4 bg-slate-50 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest">Annuler</button>
           <button 
             disabled={problem.length < 10}
             onClick={() => onSubmit({ problem, urgency })}
             className="flex-[2] py-4 bg-[#06B6D4] text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:scale-[1.02] active:scale-95 transition-all"
           >
              📤 Envoyer au Team Lead
           </button>
        </div>
      </motion.div>
    </div>
  )
}

const DetailsPanel = ({ task, appData, onClose, onSoumettreLivrable, onDemanderAide, onUpdateSousTache, onAddCommentaire }: any) => {
  const [activeTab, setActiveTab] = useState("Infos")
  const [commentText, setCommentText] = useState("")
  const projet = appData.projets.find((p: any) => p.id === task.projet_id)
  
  const doneSubtasks = task.sous_taches?.filter((st: any) => st.fait).length || 0
  const totalSubtasks = task.sous_taches?.length || 0

  return (
    <div className="fixed inset-0 z-[1000] flex justify-end">
       <div className="absolute inset-0 bg-[#0F172A]/40 backdrop-blur-sm" onClick={onClose} />
       <motion.div 
         initial={{ x: 480 }}
         animate={{ x: 0 }}
         exit={{ x: 480 }}
         className="w-[480px] h-full bg-white shadow-2xl relative flex flex-col z-[1001]"
       >
          {/* Header */}
          <div className="p-8 border-b border-slate-100 flex flex-col gap-6 relative">
             <button onClick={onClose} className="absolute top-6 right-6 p-2 text-slate-300 hover:text-slate-900 transition-colors">
                <X size={24} />
             </button>
             
             <div>
                <h3 className="text-2xl font-black text-[#0F172A] leading-tight mb-4">{task.nom}</h3>
                <div className="flex flex-wrap gap-2">
                   <Badge className="bg-slate-900 text-white border-none font-bold text-[9px] uppercase tracking-widest px-3 py-1">{projet?.nom}</Badge>
                   <Badge className="bg-blue-50 text-blue-600 border-none font-bold text-[9px] uppercase tracking-widest px-3 py-1">{task.statut}</Badge>
                   <Badge className="bg-rose-50 text-rose-500 border-none font-bold text-[9px] uppercase tracking-widest px-3 py-1">{task.priorite}</Badge>
                </div>
             </div>
          </div>

          {/* Tabs Nav */}
          <div className="flex border-b border-slate-100">
             {["Infos", "Sous-tâches", "Commentaires"].map(tab => (
               <button 
                 key={tab}
                 onClick={() => setActiveTab(tab)}
                 className={`flex-1 py-5 text-[11px] font-black uppercase tracking-[0.2em] transition-all relative ${activeTab === tab ? 'text-[#06B6D4]' : 'text-slate-400 hover:text-slate-600'}`}
               >
                  {tab}
                  {activeTab === tab && <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-0 right-0 h-1 bg-[#06B6D4] rounded-t-full" />}
               </button>
             ))}
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
             {activeTab === "Infos" && (
                <div className="space-y-10 animate-fade-in">
                   <div className="space-y-4">
                      <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Description du projet</p>
                      <p className="text-sm font-bold text-[#0F172A] leading-relaxed italic">
                         "{task.description}"
                      </p>
                   </div>
                   
                   <div className="grid grid-cols-2 gap-6">
                      <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                         <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Estimation</p>
                         <p className="text-lg font-black text-[#0F172A]">{task.estimation_jours} jours</p>
                      </div>
                      <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                         <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Deadline</p>
                         <p className="text-sm font-black text-rose-500">{task.deadline}</p>
                      </div>
                   </div>

                   <div className="space-y-4">
                      <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Membre assigné</p>
                      <div className="flex items-center gap-4 bg-white p-4 rounded-3xl border border-slate-100 shadow-sm">
                         <div className="size-12 rounded-2xl bg-[#06B6D4] flex items-center justify-center text-white font-black text-sm shadow-lg shadow-cyan-100">AZ</div>
                         <div>
                            <p className="font-black text-[#0F172A]">Moi-même (Vous)</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Développeur Full Stack</p>
                         </div>
                      </div>
                   </div>
                </div>
             )}

             {activeTab === "Sous-tâches" && (
                <div className="space-y-8 animate-fade-in">
                   <div>
                      <div className="flex justify-between items-center text-[11px] font-black text-[#0F172A] uppercase tracking-widest mb-3">
                         <span>Avancement global</span>
                         <span className="text-[#06B6D4]">{doneSubtasks}/{totalSubtasks} complétées</span>
                      </div>
                      <div className="h-2.5 bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                         <motion.div initial={{ width: 0 }} animate={{ width: `${(doneSubtasks/totalSubtasks)*100}%` }} className="h-full bg-[#06B6D4]" />
                      </div>
                   </div>

                   <div className="space-y-3">
                      {task.sous_taches?.map((st: any) => (
                        <div 
                          key={st.id} 
                          onClick={() => onUpdateSousTache(st.id, { fait: !st.fait })}
                          className="flex items-center gap-4 bg-white p-5 rounded-2xl border-[1.5px] border-slate-100 cursor-pointer hover:border-cyan-200 hover:shadow-sm transition-all group"
                        >
                           <div className={`size-5 rounded-lg border-2 flex items-center justify-center transition-all ${st.fait ? 'bg-[#06B6D4] border-[#06B6D4]' : 'bg-white border-slate-200 group-hover:border-cyan-500'}`}>
                              {st.fait && <Check size={12} className="text-white" />}
                           </div>
                           <span className={`text-sm font-black transition-all ${st.fait ? 'text-slate-300 line-through' : 'text-[#0F172A]'}`}>{st.nom}</span>
                        </div>
                      ))}
                   </div>
                </div>
             )}

             {activeTab === "Commentaires" && (
                <div className="space-y-8 h-full flex flex-col animate-fade-in">
                   <div className="flex-1 space-y-6">
                      {task.commentaires?.length > 0 ? (
                        task.commentaires.map((c: any, i: number) => (
                          <div key={i} className="flex gap-4">
                             <div className="size-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-lg">{c.auteur.slice(0,2).toUpperCase()}</div>
                             <div className="bg-slate-50 p-4 rounded-2xl rounded-tl-none flex-1 border border-slate-100">
                                <div className="flex justify-between items-center mb-2">
                                   <p className="text-[10px] font-black text-[#0F172A] uppercase tracking-widest">{c.auteur}</p>
                                   <p className="text-[9px] font-bold text-slate-300">{c.date}</p>
                                </div>
                                <p className="text-xs font-bold text-slate-600 leading-relaxed">{c.texte}</p>
                             </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-20 opacity-20 grayscale">
                           <MessageSquare size={48} className="mx-auto mb-4" />
                           <p className="text-xs font-black uppercase tracking-widest">Aucun commentaire</p>
                        </div>
                      )}
                   </div>
                   
                   <div className="pt-6 border-t border-slate-100">
                      <div className="relative">
                         <textarea 
                           className="w-full bg-slate-50 rounded-[1.5rem] border border-slate-200 p-4 pr-16 text-xs font-bold text-[#0F172A] focus:ring-4 focus:ring-cyan-50 transition-all resize-none"
                           placeholder="Ajouter un commentaire..."
                           rows={3}
                           value={commentText}
                           onChange={e => setCommentText(e.target.value)}
                         />
                         <button 
                           onClick={() => { if(commentText.trim()){ onAddCommentaire(commentText); setCommentText(""); } }}
                           className="absolute bottom-4 right-4 size-10 bg-slate-900 text-white rounded-xl flex items-center justify-center hover:bg-black transition-all shadow-lg"
                         >
                            <Send size={16} />
                         </button>
                      </div>
                   </div>
                </div>
             )}
          </div>

          {/* Action Buttons Footer */}
          <div className="p-8 bg-slate-50 border-t border-slate-100 space-y-3">
             <button 
               onClick={onSoumettreLivrable}
               className="w-full py-4 bg-[#06B6D4] text-white rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-xl shadow-cyan-100 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
             >
                <Send size={16} /> 📤 Soumettre livrable
             </button>
             <button 
               onClick={onDemanderAide}
               className="w-full py-4 border-2 border-rose-100 text-rose-500 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-rose-50 transition-all flex items-center justify-center gap-2"
             >
                <HelpCircle size={16} /> 🆘 Demander aide au Team Lead
             </button>
          </div>
       </motion.div>
    </div>
  )
}

export default DeveloperDashboard;
