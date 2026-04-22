"use client"

import React, { useState } from "react"
import { 
  Users, UserPlus, Trash2, Mail, 
  Settings, X, Check, Search, 
  MoreHorizontal, Shield, Award, 
  MapPin, Plus, Github, Linkedin, Pencil
} from "lucide-react"
import { useAppData } from "@/context/AppDataContext"
import { useAuthStore } from "@/lib/store"
import { motion, AnimatePresence } from "framer-motion"
import { Badge } from "@/components/ui/badge"

const TeamPage = () => {
  const { appData, addMembre, updateMembre, removeMembre } = useAppData()
  const { user: currentUser } = useAuthStore()
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingMember, setEditingMember] = useState<any>(null)
  const [searchQuery, setSearchQuery] = useState("")

  const canManage = currentUser?.role === "chef_projet" || currentUser?.role === "PROJECT_MANAGER" || currentUser?.role === "team_lead"

  const filteredMembers = appData.membres.filter(m => 
    `${m.nom} ${m.prenom}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.role.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleAddMember = (data: any) => {
    const initials = (data.prenom[0] + data.nom[0]).toUpperCase()
    const color = `#${Math.floor(Math.random()*16777215).toString(16)}`
    
    addMembre({
      ...data,
      id: `m${Date.now()}`,
      initiales: initials,
      couleur: color,
      skills: data.skills.split(',').map((s: string) => s.trim()),
      actif: true,
      taches_actives: 0,
      derniere_activite: new Date().toISOString()
    })
    setShowAddModal(false)
  }

  const handleUpdateMember = (data: any) => {
    updateMembre(editingMember.id, {
      ...data,
      skills: typeof data.skills === 'string' ? data.skills.split(',').map((s: string) => s.trim()) : data.skills
    })
    setEditingMember(null)
  }

  return (
    <div className="space-y-10 pb-20">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-[#0F172A] tracking-tight">Effectif NETINFO</h1>
          <div className="flex items-center gap-2">
            <Badge className="bg-[#06B6D4] text-white border-none font-bold px-3 py-1 uppercase tracking-widest text-[10px]">
              {appData.membres.length} TALENTS
            </Badge>
            <span className="text-slate-400 text-sm font-medium">Gestion et optimisation des ressources SMA</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="relative hidden md:block">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
            <input 
              type="text" 
              placeholder="Rechercher un membre..." 
              className="pl-12 pr-6 py-3 bg-white border border-slate-100 rounded-2xl text-sm font-medium focus:ring-4 focus:ring-cyan-50 focus:border-[#06B6D4] transition-all w-64 shadow-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          {canManage && (
            <button 
              onClick={() => setShowAddModal(true)}
              className="bg-[#0F172A] text-white px-6 py-3.5 rounded-2xl font-black text-xs uppercase tracking-[0.1em] hover:scale-105 active:scale-95 transition-all shadow-xl shadow-slate-200 flex items-center gap-2"
            >
              <UserPlus size={18} /> Nouveau Membre
            </button>
          )}
        </div>
      </header>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-8">
        <AnimatePresence>
          {filteredMembers.map((member, i) => (
            <motion.div 
              key={member.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: i * 0.05 }}
              className="professional-card rounded-[3rem] p-8 group hover:-translate-y-2 transition-all duration-500 bg-white relative overflow-hidden"
            >
              <div className="flex justify-between items-start mb-8 border-b border-slate-50 pb-6">
                 <div className="relative">
                    <div 
                      className="size-20 rounded-[1.8rem] flex items-center justify-center text-3xl font-black text-white shadow-xl transform group-hover:rotate-6 transition-transform duration-500"
                      style={{ backgroundColor: member.couleur }}
                    >
                      {member.initiales}
                    </div>
                    <div className={`absolute -bottom-1 -right-1 size-7 border-4 border-white rounded-full shadow-sm ${member.actif ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                 </div>
                 <div className="flex gap-2">
                    {canManage && (
                      <>
                        <button 
                          onClick={() => setEditingMember(member)}
                          className="p-2.5 bg-slate-50 text-slate-400 hover:text-[#06B6D4] rounded-xl hover:bg-cyan-50 transition-all border border-slate-100"
                        >
                          <Pencil size={16} />
                        </button>
                        <button 
                           onClick={() => { if(confirm("Supprimer ce membre ?")) removeMembre(member.id)} }
                           className="p-2.5 bg-slate-50 text-slate-400 hover:text-rose-500 rounded-xl hover:bg-rose-50 transition-all border border-slate-100"
                        >
                           <Trash2 size={16} />
                        </button>
                      </>
                    )}
                 </div>
              </div>

              <div className="mb-8">
                 <h3 className="text-2xl font-black text-[#0F172A] tracking-tight group-hover:text-[#06B6D4] transition-colors">{member.prenom} {member.nom}</h3>
                 <div className="flex items-center gap-2 mt-1">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{member.role}</p>
                    <span className="text-slate-200">•</span>
                    <p className="text-[10px] font-black text-[#6366F1] uppercase tracking-widest">{member.grade || "Sénior"}</p>
                 </div>
                 <div className="mt-5 flex flex-wrap gap-2">
                    {member.skills?.map((skill: string, si: number) => (
                      <Badge key={si} className="bg-slate-50 text-slate-500 border-none font-bold text-[9px] px-3 py-1 tracking-wider uppercase">
                        {skill}
                      </Badge>
                    ))}
                 </div>
              </div>

              <div className="bg-[#F8FAFC] rounded-[2rem] p-6 mb-8 border border-slate-100/50">
                 <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2">
                       <Award size={14} className="text-amber-500" />
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Performance IA</span>
                    </div>
                    <span className="text-sm font-black text-[#0F172A]">92%</span>
                 </div>
                 <div className="flex items-center gap-4 pt-4 border-t border-slate-200/50">
                    <div>
                       <p className="text-[9px] font-black text-slate-400 uppercase leading-none mb-1">Tâches</p>
                       <p className="text-sm font-black text-[#0F172A]">{member.taches_actives} EN COURS</p>
                    </div>
                    <div className="h-8 w-px bg-slate-200/50 mx-auto" />
                    <div>
                       <p className="text-[9px] font-black text-slate-400 uppercase leading-none mb-1">Dispo</p>
                       <p className="text-sm font-black text-emerald-500">LIBRE</p>
                    </div>
                 </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                 <p className="text-[10px] font-bold text-slate-300 uppercase tracking-[0.12em] flex items-center gap-2 truncate pr-2">
                   <Mail size={12} className="shrink-0" /> {member.email}
                 </p>
                 <div className="flex gap-2 shrink-0">
                    <div className="size-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-300 group-hover:bg-indigo-50 group-hover:text-indigo-500 transition-all cursor-pointer shadow-sm"><Linkedin size={14} /></div>
                    <div className="size-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-300 group-hover:bg-slate-900 group-hover:text-white transition-all cursor-pointer shadow-sm"><Github size={14} /></div>
                 </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {(showAddModal || editingMember) && (
          <MemberModal 
            member={editingMember}
            onClose={() => { setShowAddModal(false); setEditingMember(null); }}
            onSubmit={editingMember ? handleUpdateMember : handleAddMember}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

const MemberModal = ({ member, onClose, onSubmit }: any) => {
  const [formData, setFormData] = useState({
    nom: member?.nom || "",
    prenom: member?.prenom || "",
    email: member?.email || "",
    role: member?.role || "développeur",
    grade: member?.grade || "Mid",
    skills: member?.skills?.join(', ') || ""
  })

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#0F172A]/80 backdrop-blur-md" onClick={onClose} />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white w-full max-w-xl rounded-[3rem] shadow-2xl p-10 relative overflow-hidden"
      >
        <div className="flex justify-between items-center mb-10">
          <div>
            <h3 className="text-2xl font-black text-[#0F172A]">{member ? "Modifier le Talent" : "Nouveau Talent"}</h3>
            <p className="text-sm font-medium text-slate-400">Remplissez les détails du membre d'équipe</p>
          </div>
          <button onClick={onClose} className="p-3 bg-slate-50 rounded-2xl text-slate-400 hover:text-slate-600 transition-all">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); onSubmit(formData); }} className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">PRÉNOM</label>
              <input 
                className="w-full rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm font-bold focus:ring-4 focus:ring-cyan-50"
                value={formData.prenom}
                onChange={(e) => setFormData({...formData, prenom: e.target.value})}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">NOM</label>
              <input 
                className="w-full rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm font-bold focus:ring-4 focus:ring-cyan-50"
                value={formData.nom}
                onChange={(e) => setFormData({...formData, nom: e.target.value})}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">EMAIL PROFESSIONNEL</label>
            <input 
              type="email"
              className="w-full rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm font-bold focus:ring-4 focus:ring-cyan-50"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">RÔLE</label>
              <select 
                className="w-full rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm font-bold focus:ring-4 focus:ring-cyan-50"
                value={formData.role}
                onChange={(e) => setFormData({...formData, role: e.target.value})}
              >
                <option value="développeur">Développeur</option>
                <option value="team_lead">Team Lead</option>
                <option value="designer">Designer UI/UX</option>
                <option value="testeur">Testeur QA</option>
                <option value="chef_projet">Chef de Projet</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">GRADE</label>
              <select 
                className="w-full rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm font-bold focus:ring-4 focus:ring-cyan-50"
                value={formData.grade}
                onChange={(e) => setFormData({...formData, grade: e.target.value})}
              >
                <option value="Junior">Junior</option>
                <option value="Mid">Confirmé (Mid)</option>
                <option value="Senior">Senior</option>
                <option value="Expert">Expert / Lead</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">SKILLS (SÉPARÉS PAR VIRGULE)</label>
            <input 
              className="w-full rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm font-bold focus:ring-4 focus:ring-cyan-50"
              placeholder="React, FastAPI, Docker..."
              value={formData.skills}
              onChange={(e) => setFormData({...formData, skills: e.target.value})}
            />
          </div>

          <button 
            type="submit"
            className="w-full py-4 bg-[#06B6D4] text-white rounded-[1.5rem] font-black text-xs uppercase tracking-widest shadow-xl shadow-cyan-100 hover:scale-[1.02] active:scale-95 transition-all mt-4"
          >
            {member ? "ENREGISTRER LES MODIFICATIONS" : "AJOUTER AU SMA"}
          </button>
        </form>
      </motion.div>
    </div>
  )
}

export default TeamPage;
