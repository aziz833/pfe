"use client"

import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, UserPlus, Mail, Shield, Briefcase, Lock, Loader2, CheckCircle2 } from "lucide-react"
import axios from "axios"
import { useAuthStore } from "@/lib/store"

interface AddMemberModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export default function AddMemberModal({ isOpen, onClose, onSuccess }: AddMemberModalProps) {
  const token = useAuthStore(state => state.token)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState < string | null > (null)

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    position: "Développeur Senior",
    role: "TEAM_MEMBER"
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      await axios.post("http://localhost:8000/api/members/", formData, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setSuccess(true)
      setTimeout(() => {
        setSuccess(false)
        onSuccess()
        onClose()
        setFormData({
            full_name: "",
            email: "",
            password: "",
            position: "Développeur Senior",
            role: "TEAM_MEMBER"
        })
      }, 2000)
    } catch (err: any) {
      setError(err.response?.data?.detail || "Une erreur est survenue lors de l'ajout du membre.")
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-md"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-lg glass-card border-white/5 bg-[#080B14]/80 rounded-[2.5rem] p-8 sm:p-10 shadow-2xl overflow-hidden border border-white/10"
          >
            {/* Background Accents */}
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Header */}
            <div className="flex justify-between items-center mb-8 relative z-10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                  <UserPlus size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-white font-orbitron tracking-tight">AJOUTER TRANSMETTEUR</h2>
                  <p className="text-[10px] font-orbitron text-white/40 uppercase tracking-[0.2em] mt-1">Recrutement de nouveau talent</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-10 h-10 rounded-xl glass-card border-white/5 flex items-center justify-center text-white/40 hover:text-white transition-all hover:bg-white/5"
              >
                <X size={20} />
              </button>
            </div>

            {success ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="py-12 flex flex-col items-center text-center relative z-10"
              >
                <div className="w-20 h-20 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-6 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                  <CheckCircle2 size={40} className="animate-pulse" />
                </div>
                <h3 className="text-xl font-black text-white font-orbitron tracking-widest mb-2">AJOUT RÉUSSI</h3>
                <p className="text-white/60 font-medium">Le nouveau membre est maintenant opérationnel.</p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                {error && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 text-xs font-bold"
                  >
                    {error}
                  </motion.div>
                )}

                <div className="space-y-4">
                  {/* Nom Full Name */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-orbitron text-white/40 uppercase tracking-widest ml-4">Identification Complète</label>
                    <div className="relative group">
                      <div className="absolute left-5 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-cyan-400 transition-colors">
                        <UserPlus size={18} />
                      </div>
                      <input
                        required
                        type="text"
                        name="full_name"
                        value={formData.full_name}
                        onChange={handleChange}
                        placeholder="Ex: Mohamed Amine"
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-14 pr-6 text-sm text-white focus:outline-none focus:border-cyan-500/50 focus:bg-white/10 transition-all placeholder:text-white/20"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-orbitron text-white/40 uppercase tracking-widest ml-4">Canal de Transmission (Email)</label>
                    <div className="relative group">
                      <div className="absolute left-5 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-cyan-400 transition-colors">
                        <Mail size={18} />
                      </div>
                      <input
                        required
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="amine@netinfo.com"
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-14 pr-6 text-sm text-white focus:outline-none focus:border-cyan-500/50 focus:bg-white/10 transition-all placeholder:text-white/20"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-orbitron text-white/40 uppercase tracking-widest ml-4">Code d'Accès Sécurisé</label>
                    <div className="relative group">
                      <div className="absolute left-5 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-cyan-400 transition-colors">
                        <Lock size={18} />
                      </div>
                      <input
                        required
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="••••••••"
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-14 pr-6 text-sm text-white focus:outline-none focus:border-cyan-500/50 focus:bg-white/10 transition-all placeholder:text-white/20"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Position */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-orbitron text-white/40 uppercase tracking-widest ml-4">Poste</label>
                      <div className="relative group">
                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-cyan-400 transition-colors">
                          <Briefcase size={18} />
                        </div>
                        <input
                          type="text"
                          name="position"
                          value={formData.position}
                          onChange={handleChange}
                          placeholder="Développeur..."
                          className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-14 pr-6 text-sm text-white focus:outline-none focus:border-cyan-500/50 focus:bg-white/10 transition-all placeholder:text-white/20"
                        />
                      </div>
                    </div>

                    {/* Role */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-orbitron text-white/40 uppercase tracking-widest ml-4">Habilitation (Rôle)</label>
                      <div className="relative group">
                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-cyan-400 transition-colors">
                          <Shield size={18} />
                        </div>
                        <select
                          name="role"
                          value={formData.role}
                          onChange={handleChange}
                          className="w-full bg-[#080B14] border border-white/10 rounded-2xl py-4 pl-14 pr-6 text-sm text-white focus:outline-none focus:border-cyan-500/50 focus:bg-white/10 transition-all appearance-none"
                        >
                          <option value="TEAM_MEMBER">Membre Équipe</option>
                          <option value="PROJECT_MANAGER">Manager Projet</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="flex flex-col sm:flex-row gap-4 pt-6">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 py-4 glass-card border-white/5 border border-white/10 rounded-2xl text-[10px] font-orbitron font-black text-white/40 uppercase tracking-widest hover:bg-white/5 transition-all"
                  >
                    AVORTER
                  </button>
                  <button
                    disabled={loading}
                    type="submit"
                    className="flex-1 py-4 bg-[#00FFD1] text-black rounded-2xl text-[10px] font-orbitron font-black uppercase tracking-widest hover:bg-cyan-400 transition-all shadow-[0_0_25px_rgba(0,255,209,0.3)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 group"
                  >
                    {loading ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <>
                        INITIALISER <UserPlus size={18} className="group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
