"use client"

import React, { useState } from "react"
import { 
  Briefcase, Zap, AlertTriangle, Users, 
  Check, X, Search, Clock, ArrowUpRight,
  TrendingUp, BarChart3, ShieldCheck, CheckCircle2,
  FileText, Download, Database
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useAppData } from "@/context/AppDataContext"
import { motion, AnimatePresence } from "framer-motion"
import confetti from "canvas-confetti"
import NewProjectWizard from "@/components/projects/NewProjectWizard"
import ProjectDetailModal from "@/components/projects/ProjectDetailModal"

const ManagerDashboard = () => {
  const { appData, updateTache, addNotification } = useAppData()
  const [activeTab, setActiveTab] = useState<'overview' | 'validation'>('overview')
  const [showModal, setShowModal] = useState(false)
  const [reportGenerating, setReportGenerating] = useState(false)
  const [selectedProject, setSelectedProject] = useState<any>(null)
  
  const stats = {
    totalProjets: appData.projets.length,
    projetsActifs: appData.projets.filter((p: any) => p.statut === 'en_cours').length,
    risques: appData.taches.filter((t: any) => t.priorite === 'urgent' && t.statut !== 'done').length,
    membres: appData.membres.length
  }

  const livrablesValides = appData.taches.filter((t: any) => t.livrable?.statut === 'valide').length

  const generatePFEReport = () => {
    setReportGenerating(true)
    setTimeout(() => {
      const rows = [
        ['NETINFO SMA Platform — Rapport PFE'],
        ['Généré le', new Date().toLocaleDateString('fr-FR')],
        ['Chef de Projet', 'Samia Chelbi'],
        [''],
        ['=== PROJETS ==='],
        ['Nom', 'Domaine', 'Statut', 'Progression', 'Deadline'],
        ...appData.projets.map((p: any) => [p.nom, p.domaine, p.statut, `${p.progression}%`, p.deadline]),
        [''],
        ['=== ÉQUIPE ==='],
        ['Nom', 'Rôle', 'Grade', 'Spécialité', 'Email'],
        ...appData.membres.map((m: any) => [m.nom, m.role, m.grade, m.specialite, m.email]),
        [''],
        ['=== TÂCHES ==='],
        ['Nom', 'Priorité', 'Statut', 'Assigné à', 'Deadline'],
        ...appData.taches.map((t: any) => {
          const m = appData.membres.find((mb: any) => mb.id === t.assignee_id)
          return [t.nom, t.priorite, t.statut, m?.nom || '-', t.deadline]
        }),
        [''],
        ['=== STATISTIQUES ==='],
        ['Projets gérés', appData.projets.length],
        ['Membres équipe', appData.membres.length],
        ['Tâches totales', appData.taches.length],
        ['Livrables validés', livrablesValides]
      ]
      const csvContent = rows.map(r => r.join(',')).join('\n')
      const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = `Rapport_PFE_NETINFO_${new Date().toISOString().slice(0,10)}.csv`
      link.click()
      setReportGenerating(false)
      alert('📄 Rapport PFE généré et téléchargé !')
    }, 1500)
  }

  const exportCSV = () => {
    const rows = [
      ['Statistiques SMA — NETINFO Nabeul'],
      ['Date', new Date().toLocaleDateString('fr-FR')],
      ['Projets totaux', appData.projets.length],
      ['Projets actifs', stats.projetsActifs],
      ['Membres', appData.membres.length],
      ['Tâches totales', appData.taches.length],
      ['Tâches terminées', appData.taches.filter((t:any)=>t.statut==='done').length],
      ['Livrables validés', livrablesValides]
    ]
    const csv = rows.map(r => r.join(',')).join('\n')
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `Stats_SMA_${new Date().toISOString().slice(0,10)}.csv`
    link.click()
    alert('📊 Statistiques exportées !')
  }

  const livrablesEnAttente = appData.taches.filter((t: any) => t.livrable && t.livrable.statut === 'en_attente')

  const validerLivrable = (task: any) => {
    updateTache(task.id, { 
      statut: 'done', 
      livrable: { ...task.livrable, statut: 'valide' } 
    })
    addNotification({
      pour: task.assignee_id,
      type: 'livrable_valide',
      titre: '✅ Livrable validé par Samia !',
      message: `Votre travail sur "${task.nom}" a été approuvé. Vous pouvez passer à la suite.`,
      date: new Date().toISOString(),
      lu: false
    })
    confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } })
  }

  const rejeterLivrable = (task: any) => {
    const reason = prompt("Indiquez le motif du rejet pour le développeur :")
    if (reason === null) return
    
    updateTache(task.id, { 
      statut: 'in_progress', 
      livrable: { ...task.livrable, statut: 'rejete', raison_rejet: reason } 
    })
    addNotification({
      pour: task.assignee_id,
      type: 'livrable_rejete',
      titre: '❌ Modification Requise',
      message: `Votre livrable pour "${task.nom}" a été rejeté. Raison : ${reason}`,
      date: new Date().toISOString(),
      lu: false
    })
  }

  return (
    <div className="space-y-10">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-[#0F172A] tracking-tight">Espace Direction — Samia 👋</h1>
          <div className="flex items-center gap-2">
            <Badge className="bg-[#0F172A] text-[#06B6D4] border-none font-black px-3 py-1">MANAGER DE SOCIÉTÉ</Badge>
            <span className="text-slate-400 text-sm font-medium italic">Vision stratégique et validation finale des jalons</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
           <div className="hidden md:flex flex-col items-end mr-4">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Aujourd'hui</span>
              <span className="text-sm font-bold text-[#0F172A]">Lundi 20 Avril 2026</span>
           </div>
           <button
             onClick={() => setShowModal(true)}
             className="bg-[#06B6D4] text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-cyan-100 hover:scale-105 transition-all"
           >
             + NOUVEAU PROJET
           </button>
        </div>
      </header>

      <AnimatePresence>
        {showModal && (
          <NewProjectWizard showModal={showModal} setShowModal={setShowModal} />
        )}
      </AnimatePresence>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-slate-100">
         <button 
           onClick={() => setActiveTab('overview')}
           className={`pb-4 px-2 text-xs font-black uppercase tracking-widest transition-all relative ${activeTab === 'overview' ? 'text-[#06B6D4]' : 'text-slate-400 hover:text-slate-600'}`}
         >
            Vue d'ensemble
            {activeTab === 'overview' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-1 bg-[#06B6D4] rounded-t-full" />}
         </button>
         <button 
           onClick={() => setActiveTab('validation')}
           className={`pb-4 px-2 text-xs font-black uppercase tracking-widest transition-all relative ${activeTab === 'validation' ? 'text-[#06B6D4]' : 'text-slate-400 hover:text-slate-600'}`}
         >
            Validation Livrables
            {livrablesEnAttente.length > 0 && (
              <span className="ml-2 bg-rose-500 text-white text-[8px] px-1.5 py-0.5 rounded-full">{livrablesEnAttente.length}</span>
            )}
            {activeTab === 'validation' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-1 bg-[#06B6D4] rounded-t-full" />}
         </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'overview' ? (
          <motion.div 
            key="overview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-10"
          >
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard title="TOTAL PROJETS" value={stats.totalProjets} icon={<Briefcase />} color="border-[#06B6D4]" iconColor="text-[#06B6D4]" />
              <StatCard title="CROISSANCE" value="+12%" icon={<TrendingUp />} color="border-indigo-500" iconColor="text-indigo-500" />
              <StatCard title="RISQUES IA" value={stats.risques} icon={<AlertTriangle />} color="border-rose-500" iconColor="text-rose-500" alert={stats.risques > 0} />
              <StatCard title="ÉQUIPE SMA" value={stats.membres} icon={<Users />} color="border-emerald-500" iconColor="text-emerald-500" />
            </div>

            <div className="grid grid-cols-1 gap-10">
              <section className="space-y-6">
                 <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">📊 ÉTAT D'AVANCEMENT DES PORTEFEUILLES</h2>
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {appData.projets.map((project: any) => (
                      <div 
                        key={project.id} 
                        onClick={() => setSelectedProject(project)}
                        className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm group hover:shadow-xl transition-all cursor-pointer"
                      >
                         <div className="flex justify-between items-start mb-6">
                            <div className="size-12 rounded-2xl bg-slate-50 flex items-center justify-center text-[#06B6D4] shadow-inner group-hover:bg-cyan-50 transition-colors">
                               <BarChart3 size={24} />
                            </div>
                            <span className="text-2xl font-black text-[#0F172A]">{project.progression}%</span>
                         </div>
                         <h3 className="text-lg font-black text-[#0F172A] mb-2 group-hover:text-[#06B6D4] transition-colors">{project.nom}</h3>
                         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6">ID: {project.id} • {project.domaine}</p>
                         
                         <div className="h-3 bg-slate-50 rounded-full border border-slate-100 overflow-hidden">
                            <motion.div 
                               initial={{ width: 0 }}
                               animate={{ width: `${project.progression}%` }}
                               className="h-full bg-gradient-to-r from-[#06B6D4] to-indigo-500" 
                            />
                         </div>
                      </div>
                    ))}
                 </div>
              </section>
            </div>
          </motion.div>

        ) : (
          <motion.div 
            key="validation"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
          >
             <div className="flex items-center justify-between mb-2">
                <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">✨ CENTRE DÉCISIONNEL DE VALIDATION</h2>
                <Badge className="bg-[#06B6D4]/10 text-[#06B6D4] border-none font-bold">{livrablesEnAttente.length} En attente</Badge>
             </div>

             <div className="grid grid-cols-1 gap-6">
                {livrablesEnAttente.length === 0 ? (
                  <div className="bg-white rounded-[3rem] p-20 text-center border-2 border-dashed border-slate-100">
                     <CheckCircle2 size={64} className="text-emerald-200 mx-auto mb-6" />
                     <p className="text-lg font-black text-slate-400 uppercase tracking-widest">Opérations terminées</p>
                     <p className="text-sm text-slate-300 mt-2">Tous les livrables de vos développeurs ont été validés.</p>
                  </div>
                ) : (
                  livrablesEnAttente.map((t: any) => (
                    <LivrableDecisionCard 
                      key={t.id}
                      task={t}
                      member={appData.membres.find((m: any) => m.id === t.assignee_id)}
                      onValider={() => validerLivrable(t)}
                      onRejeter={() => rejeterLivrable(t)}
                    />
                  ))
                )}
             </div>
          </motion.div>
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

const StatCard = ({ title, value, icon, color, iconColor, alert }: any) => (
  <div className={`bg-white p-8 rounded-[2.5rem] border-b-4 ${color} shadow-sm relative overflow-hidden group hover:y-[-4px] transition-all`}>
    <div className="flex justify-between items-start">
       <div className={`size-12 rounded-2xl bg-slate-50 ${iconColor} flex items-center justify-center mb-6`}>
          {React.cloneElement(icon, { size: 24 })}
       </div>
       {alert && (
          <div className="size-2.5 rounded-full bg-rose-500 animate-ping" />
       )}
    </div>
    <p className="text-3xl font-black text-[#0F172A] mb-1">{value}</p>
    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest leading-none">{title}</p>
  </div>
)

const LivrableDecisionCard = ({ task, member, onValider, onRejeter }: any) => {
  return (
    <div className="bg-white rounded-[3rem] border border-slate-100 overflow-hidden shadow-sm flex flex-col md:flex-row">
       <div className="w-full md:w-[35%] p-10 bg-slate-50/50 border-r border-slate-100 flex flex-col justify-between">
          <div>
             <div className="flex items-center gap-4 mb-6">
                <div className="size-14 rounded-2xl flex items-center justify-center text-white text-lg font-black shadow-lg" style={{ backgroundColor: member?.couleur }}>
                   {member?.initiales}
                </div>
                <div>
                   <p className="font-extrabold text-[#0F172A]">{member?.nom}</p>
                   <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{member?.role}</p>
                </div>
             </div>
             <div className="space-y-4">
                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-400">
                   <span>TEMPS DÉCLARÉ</span>
                   <span className="text-[#0F172A]">{task.livrable.temps_passe}H</span>
                </div>
                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-400">
                   <span>TECHNOLOGIE</span>
                   <Badge className="bg-blue-50 text-blue-600 border-none font-bold text-[8px]">{task.livrable.langage}</Badge>
                </div>
             </div>
          </div>
          <div className="mt-10">
             <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-2">DATE DE SOUMISSION</p>
             <p className="text-xs font-bold text-slate-500">{new Date(task.livrable.date_soumission).toLocaleString('fr-FR')}</p>
          </div>
       </div>

       <div className="flex-1 p-10 flex flex-col justify-between">
          <div className="space-y-6">
             <div className="flex justify-between items-start">
                <h3 className="text-2xl font-black text-[#0F172A] leading-tight">{task.nom}</h3>
                <Badge variant="outline" className="border-slate-200 text-slate-400 text-[10px] font-bold">SOUS REVUE</Badge>
             </div>
             <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                <p className="text-sm font-bold text-[#0F172A] leading-relaxed line-clamp-3 italic">
                   "{task.livrable.description}"
                </p>
             </div>
             {task.livrable.code && (
               <div className="p-4 bg-[#0F172A] rounded-2xl font-mono text-[10px] text-cyan-400/70 overflow-hidden line-clamp-2">
                  {task.livrable.code}
               </div>
             )}
          </div>

          <div className="flex gap-4 mt-10">
             <button 
               onClick={onRejeter}
               className="flex-1 py-4 border-2 border-rose-100 text-rose-500 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-50 transition-all flex items-center justify-center gap-2"
             >
                <X size={16} /> REJETER LE LIVRABLE
             </button>
             <button 
               onClick={onValider}
               className="flex-[2] py-4 bg-[#10B981] text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-emerald-100 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
             >
                <Check size={16} /> VALIDER & DÉBLOQUER LE DÉVELOPPEUR
             </button>
          </div>
       </div>
    </div>
  )
}

export default ManagerDashboard;
