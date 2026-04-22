"use client"

import React, { useState } from "react"
import { 
  Folder, Plus, Search, Calendar, 
  Settings, Trash2, Pencil, X, 
  CheckCircle2, Clock, BarChart3, 
  ArrowUpRight, Users, Zap
} from "lucide-react"
import { useAppData } from "@/context/AppDataContext"
import { useAuthStore } from "@/lib/store"
import { motion, AnimatePresence } from "framer-motion"
import { Badge } from "@/components/ui/badge"
import ProjectDetailModal from "@/components/projects/ProjectDetailModal"

const ProjectsPage = () => {
  const { appData, addProjet, updateProjet, removeProjet } = useAppData()
  const { user: currentUser } = useAuthStore()
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingProject, setEditingProject] = useState<any>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedProject, setSelectedProject] = useState<any>(null)

  const canManage = currentUser?.role === "chef_projet" || currentUser?.role === "PROJECT_MANAGER"

  const filteredProjects = appData.projets.filter(p => 
    p.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.description.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleAddProject = (data: any) => {
    addProjet({
      ...data,
      id: `p${Date.now()}`,
      progression: 0,
      jalons: [],
      sprints: []
    })
    setShowAddModal(false)
  }

  const handleUpdate = (data: any) => {
    updateProjet(editingProject.id, data)
    setEditingProject(null)
  }

  return (
    <div className="space-y-10 pb-20">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-[#0F172A] tracking-tight">Portefeuille Projets</h1>
          <div className="flex items-center gap-2">
            <Badge className="bg-[#6366F1] text-white border-none font-bold px-3 py-1 uppercase tracking-widest text-[10px]">
              {appData.projets.length} PROJETS ACTIFS
            </Badge>
            <span className="text-slate-400 text-sm font-medium">Suivi stratégique et jalons critiques</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="relative hidden md:block">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
            <input 
              type="text" 
              placeholder="Rechercher un projet..." 
              className="pl-12 pr-6 py-3 bg-white border border-slate-100 rounded-2xl text-sm font-medium focus:ring-4 focus:ring-cyan-50 focus:border-[#06B6D4] transition-all w-64 shadow-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </header>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <AnimatePresence>
          {filteredProjects.map((project, i) => (
            <motion.div 
              key={project.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: i * 0.05 }}
              className="professional-card rounded-[3rem] p-10 group bg-white border border-slate-100 hover:shadow-2xl hover:shadow-slate-200 transition-all duration-500 overflow-hidden relative"
            >
              <div className="flex justify-between items-start mb-8">
                <div className="size-16 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-300 group-hover:bg-cyan-50 group-hover:text-[#06B6D4] group-hover:rotate-6 transition-all duration-500">
                  <Folder size={32} />
                </div>
                <div className="flex gap-2">
                   <Badge className={`border-none font-black text-[9px] px-3 py-1 tracking-widest uppercase ${
                     project.statut === 'en_cours' ? 'bg-emerald-50 text-emerald-600' : 
                     project.statut === 'planification' ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-500'
                   }`}>
                     {project.statut.replace('_', ' ')}
                   </Badge>
                   {canManage && (
                     <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                       <button onClick={() => setEditingProject(project)} className="p-2 bg-slate-50 text-slate-400 hover:text-[#06B6D4] rounded-xl hover:bg-cyan-50 transition-all"><Pencil size={14} /></button>
                       <button onClick={() => {if(confirm("Supprimer ce projet ?")) removeProjet(project.id)}} className="p-2 bg-slate-50 text-slate-400 hover:text-rose-500 rounded-xl hover:bg-rose-50 transition-all"><Trash2 size={14} /></button>
                     </div>
                   )}
                </div>
              </div>

              <div className="mb-10">
                 <h3 className="text-3xl font-black text-[#0F172A] tracking-tight group-hover:text-[#06B6D4] transition-colors mb-2">{project.nom}</h3>
                 <p className="text-sm text-slate-500 font-medium leading-relaxed max-w-lg mb-6">{project.description}</p>
                 <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                       <Calendar size={14} className="text-slate-300" />
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">DEADLINE: {project.deadline}</span>
                    </div>
                    <div className="flex items-center gap-2">
                       <Users size={14} className="text-slate-300" />
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{appData.membres.length} MEMBRES</span>
                    </div>
                 </div>
              </div>

              {/* Progress */}
              <div className="space-y-4 mb-10">
                 <div className="flex justify-between items-end mb-2">
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] leading-none">PROGRESSION GLOBALE</p>
                    <p className="text-2xl font-black text-[#0F172A] leading-none">{project.progression}%</p>
                 </div>
                 <div className="h-3 bg-slate-50 rounded-full border border-slate-100 overflow-hidden p-0.5 shadow-inner">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${project.progression}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className={`h-full rounded-full ${project.progression === 100 ? 'bg-emerald-500' : 'bg-gradient-to-r from-[#06B6D4] to-indigo-500'}`}
                    />
                 </div>
              </div>

              {/* Milestones / Jalons Section */}
              <div className="bg-[#F8FAFC] rounded-[2.5rem] p-8 border border-slate-100/50">
                 <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                   <Zap size={14} className="text-amber-500" /> JALONS CLÉS
                 </h4>
                 <div className="space-y-6 relative before:absolute before:left-[9px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200/50">
                    {project.jalons?.slice(0, 3).map((jalon: any, ji: number) => (
                      <div key={ji} className="relative pl-8">
                         <div className={`absolute left-0 top-1 size-[18px] rounded-full border-[3px] border-white z-10 shadow-sm ${jalon.atteint ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                         <div className="flex justify-between items-center">
                            <p className={`text-sm font-bold ${jalon.atteint ? 'text-[#0F172A]' : 'text-slate-400'}`}>{jalon.nom}</p>
                            <span className="text-[10px] font-black text-slate-300 uppercase">{jalon.date}</span>
                         </div>
                      </div>
                    ))}
                 </div>
                 <button 
                   onClick={() => setSelectedProject(project)}
                   className="w-full mt-8 py-3 bg-white border border-slate-100 rounded-xl text-[10px] font-black text-[#06B6D4] uppercase tracking-widest hover:bg-cyan-50 transition-all flex items-center justify-center gap-2 shadow-sm"
                 >
                   DÉTAILS DU PROJET <ArrowUpRight size={14} />
                 </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {(showAddModal || editingProject) && (
          <ProjectModal 
            project={editingProject}
            onClose={() => { setShowAddModal(false); setEditingProject(null); }}
            onSubmit={editingProject ? handleUpdate : handleAddProject}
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

const ProjectModal = ({ project, onClose, onSubmit }: any) => {
  const [formData, setFormData] = useState({
    nom: project?.nom || "",
    description: project?.description || "",
    statut: project?.statut || "en_cours",
    deadline: project?.deadline || new Date().toISOString().split('T')[0]
  })

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#0F172A]/80 backdrop-blur-md" onClick={onClose} />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white w-full max-w-xl rounded-[3rem] shadow-2xl p-10 relative"
      >
        <div className="flex justify-between items-center mb-10">
          <div>
            <h3 className="text-2xl font-black text-[#0F172A]">{project ? "Éditer le Projet" : "Nouveau Projet Stratégique"}</h3>
            <p className="text-sm font-medium text-slate-400">Définissez les objectifs et la deadline</p>
          </div>
          <button onClick={onClose} className="p-3 bg-slate-50 rounded-2xl text-slate-400 hover:text-slate-600 transition-all">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); onSubmit(formData); }} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">NOM DU PROJET</label>
            <input 
              className="w-full rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm font-bold focus:ring-4 focus:ring-cyan-50"
              value={formData.nom}
              onChange={(e) => setFormData({...formData, nom: e.target.value})}
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">DESCRIPTION</label>
            <textarea 
              className="w-full h-32 rounded-2xl border border-slate-100 bg-slate-50 p-6 text-sm font-medium focus:ring-4 focus:ring-cyan-50"
              placeholder="Décrivez les objectifs du projet..."
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">STATUT INITIAL</label>
              <select 
                className="w-full rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm font-bold focus:ring-4 focus:ring-cyan-50"
                value={formData.statut}
                onChange={(e) => setFormData({...formData, statut: e.target.value})}
              >
                <option value="en_cours">En cours</option>
                <option value="planification">Planification</option>
                <option value="termine">Terminé</option>
                <option value="bloque">Bloqué</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">DEADLINE</label>
              <input 
                type="date"
                className="w-full rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm font-bold focus:ring-4 focus:ring-cyan-50"
                value={formData.deadline}
                onChange={(e) => setFormData({...formData, deadline: e.target.value})}
                required
              />
            </div>
          </div>

          <button 
            type="submit"
            className="w-full py-4 bg-[#06B6D4] text-white rounded-[1.5rem] font-black text-xs uppercase tracking-widest shadow-xl shadow-cyan-100 hover:scale-[1.02] active:scale-95 transition-all mt-4"
          >
            {project ? "MAINTENIR LE PROJET" : "INITIALISER LE PROJET"}
          </button>
        </form>
      </motion.div>
    </div>
  )
}

export default ProjectsPage;
