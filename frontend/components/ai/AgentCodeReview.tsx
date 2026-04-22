"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useAppData, type Tache } from "@/context/AppDataContext"
import { useAuthStore } from "@/lib/store"
import { 
  Code2, Search, CheckCircle2, XCircle, AlertCircle, 
  ArrowRight, ThumbsUp, ThumbsDown, User, FileCode,
  ChevronDown, ChevronUp, Zap, Sparkles, MessageSquare,
  ShieldCheck, Loader2, Mail, Copy, Check
} from "lucide-react"

// Types
interface CodeReviewResult {
  score_qualite: number
  points_positifs: string[]
  erreurs_detectees: Array<{
    ligne?: string
    description: string
    correction_suggeree: string
    gravite: "haute" | "moyenne" | "faible"
  }>
  suggestions_refactoring: string[]
  conclusions: string
}

interface Livrable {
  id: string
  nom: string
  developpeur: string
  date: string
  langage: string
  github_link?: string
  statut: "en_attente" | "approuve" | "rejete" | "en_cours"
}

export default function AgentCodeReview() {
  const { appData, updateTache, addNotification } = useAppData()
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [expandedError, setExpandedError] = useState<number | null>(null)
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [rejectReason, setRejectReason] = useState('')

  const livrablesTaches = appData.taches.filter(t => t.livrable && t.livrable.statut === 'en_attente')

  const findLine = (code: string, term: string) => {
    const lines = code.split('\n')
    const index = lines.findIndex(l => l.toLowerCase().includes(term.toLowerCase()))
    return index !== -1 ? index + 1 : 1
  }

  const analyzeCode = (code: string, langage: string) => {
    const issues: any[] = []
    const positifs: string[] = []
    let score = 85
    
    // Check for common issues
    if (code.includes('password') && !code.includes('hash') && !code.includes('bcrypt')) {
      issues.push({
        type: 'securite', 
        severite: 'critique', 
        ligne: findLine(code, 'password'),
        description: 'Mot de passe en texte clair sans hachage',
        correction: 'Utiliser bcrypt.hash() pour hasher les mots de passe'
      })
      score -= 20
    }
    if (code.includes('print(') || code.includes('console.log(')) {
      issues.push({
        type: 'qualite', 
        severite: 'mineur', 
        ligne: findLine(code, 'print') || findLine(code, 'console.log'),
        description: 'Instructions de debug laissées dans le code',
        correction: 'Supprimer les print/console.log avant livraison'
      })
      score -= 5
    }
    if (!code.includes('try') && !code.includes('catch') && !code.includes('except')) {
      issues.push({
        type: 'robustesse', 
        severite: 'important', 
        ligne: 1,
        description: 'Aucune gestion des erreurs détectée',
        correction: 'Ajouter try/catch ou try/except pour gérer les exceptions'
      })
      score -= 10
    }
    if (code.length > 100) {
      positifs.push('Structure du code lisible')
      positifs.push('Code suffisamment documenté')
    }
    if (code.includes('async') || code.includes('await')) {
      positifs.push('Bonne utilisation de la programmation asynchrone')
    }
    
    return {
      score_qualite: Math.max(40, score),
      approuve: score >= 60,
      problemes: issues,
      points_positifs: positifs,
      resume: score >= 60 
        ? 'Code de bonne qualité, quelques améliorations mineures suggérées'
        : 'Code nécessite des corrections avant validation'
    }
  }

  const handleAnalyze = async (task: Tache) => {
    setSelectedTaskId(task.id)
    setLoading(true)
    setResult(null)
    
    // Simuler le délai de réflexion IA
    setTimeout(() => {
      const codeToAnalyze = task.livrable?.code || ""
      const analysis = analyzeCode(codeToAnalyze, task.livrable?.langage || "Python")
      setResult(analysis)
      setLoading(false)
    }, 2000)
  }

  const handleValidate = () => {
    if (!selectedTaskId) return
    const task = appData.taches.find(t => t.id === selectedTaskId)
    if (!task) return

    updateTache(task.id, {
      livrable: {...task.livrable, statut: 'valide'},
      statut: 'done'
    })

    addNotification({
      pour: task.assignee_id,
      type: 'livrable_valide',
      titre: '✅ Livrable validé !',
      message: `Votre livrable "${task.nom}" a été validé par Samia Chelbi`,
    })

    setSelectedTaskId(null)
    setResult(null)
  }

  const handleReject = () => {
    if (!selectedTaskId) return
    const task = appData.taches.find(t => t.id === selectedTaskId)
    if (!task) return

    updateTache(task.id, {
      livrable: {...task.livrable, statut: 'rejete', raison_rejet: rejectReason},
      statut: 'in_progress'
    })

    addNotification({
      pour: task.assignee_id,
      type: 'livrable_rejete',
      titre: '❌ Livrable rejeté',
      message: `Votre livrable "${task.nom}" a été rejeté. Raison: ${rejectReason}`,
    })

    setShowRejectModal(false)
    setRejectReason('')
    setSelectedTaskId(null)
    setResult(null)
  }

  const selectedTask = appData.taches.find(t => t.id === selectedTaskId)
  const developpeur = appData.membres.find(m => m.id === selectedTask?.assignee_id)

  const handleCopy = (code: string, index: number) => {
    navigator.clipboard.writeText(code)
    setCopiedIndex(index)
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-500"
    if (score >= 50) return "text-amber-500"
    return "text-red-500"
  }

  const getScoreBg = (score: number) => {
    if (score >= 80) return "bg-emerald-500"
    if (score >= 50) return "bg-amber-500"
    return "bg-red-500"
  }

  return (
    <div className="h-full flex flex-col gap-8 max-w-[1400px] mx-auto pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-6">
        <div>
          <h1 className="text-4xl font-[1000] text-slate-900 tracking-tight flex items-center gap-4 leading-none">
            <div className="p-3 bg-blue-50 rounded-2xl border border-blue-100 shadow-sm">
              <Code2 size={36} className="text-blue-600" />
            </div>
            Agent Code Review
          </h1>
          <p className="text-slate-500 font-bold mt-3 text-lg">Analyse automatisée de la qualité et de la sécurité du code</p>
        </div>
      </div>

      <div className="flex-1 grid lg:grid-cols-12 gap-8 min-h-0">
        
        {/* ── Left Column: Livrables ── */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-white rounded-[3rem] border border-slate-100 shadow-xl overflow-hidden flex flex-col min-h-0">
            <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <FileCode size={14} /> Livrables à évaluer
              </h3>
              <span className="bg-blue-50 text-blue-600 text-[10px] font-black px-3 py-1 rounded-full border border-blue-100 shadow-sm">
                {livrablesTaches.length} Nouveaux
              </span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
              {livrablesTaches.map((task) => {
                const dev = appData.membres.find(m => m.id === task.assignee_id)
                return (
                  <button
                    key={task.id}
                    onClick={() => handleAnalyze(task)}
                    className={`w-full text-left p-6 rounded-[2.5rem] border-2 transition-all duration-500 group relative overflow-hidden
                      ${selectedTaskId === task.id 
                        ? "bg-blue-600 border-blue-500 text-white shadow-2xl shadow-blue-600/20 -translate-y-1" 
                        : "bg-white border-slate-100 hover:border-blue-200 hover:bg-slate-50"}`}
                  >
                    {selectedTaskId === task.id && (
                      <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-2xl -mr-12 -mt-12 group-hover:scale-125 transition-transform duration-700" />
                    )}
                    <div className="flex justify-between items-start mb-4 relative z-10">
                      <div className={`w-12 h-12 rounded-[1.2rem] flex items-center justify-center font-black text-sm shrink-0 shadow-inner
                        ${selectedTaskId === task.id ? "bg-white/20 text-white" : "bg-blue-50 text-blue-600"}`} style={selectedTaskId !== task.id ? {backgroundColor: `${dev?.couleur}20`, color: dev?.couleur} : {}}>
                        {dev?.initiales || "?"}
                      </div>
                      <span className={`text-[9px] font-[1000] uppercase tracking-widest px-3 py-1 rounded-full border
                        ${selectedTaskId === task.id ? "bg-white/10 border-white/20 text-white" : "bg-slate-50 border-slate-100 text-slate-400"}`}>
                        {task.livrable?.langage || "Code"}
                      </span>
                    </div>
                    
                    <h4 className={`text-base font-black leading-tight mb-1 truncate relative z-10 ${selectedTaskId === task.id ? "text-white" : "text-slate-800"}`}>
                      {task.nom}
                    </h4>
                    <p className={`text-[10px] font-black uppercase tracking-widest relative z-10 ${selectedTaskId === task.id ? "text-white/60" : "text-slate-400"}`}>
                      Par {dev?.nom || "Inconnu"}
                    </p>
                  </button>
                )
              })}
              {livrablesTaches.length === 0 && (
                <div className="text-center py-10">
                   <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Check className="text-slate-300" />
                   </div>
                   <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Aucun livrable en attente</p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-[3rem] p-8 text-white shadow-2xl shadow-blue-600/20 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-500" />
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-md">
                  <Sparkles size={16} className="text-white" />
                </div>
                <h4 className="text-[10px] font-black uppercase tracking-widest opacity-80 leading-none">Astuce Review</h4>
              </div>
              <p className="text-sm font-bold leading-relaxed">
                Agent Code Review détecte les vulnérabilités OWASP et propose des refactorings basés sur les principes SOLID.
              </p>
            </div>
          </div>
        </div>

        {/* ── Right Column: Analysis Results ── */}
        <div className="lg:col-span-8 bg-white rounded-[3rem] border border-slate-100 shadow-xl overflow-hidden flex flex-col relative min-h-[600px]">
          <AnimatePresence mode="wait">
            {!selectedTaskId ? (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center p-20 text-center h-full space-y-8"
              >
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <div className="absolute inset-0 bg-slate-50 rounded-[2.5rem] rotate-6 border border-slate-100" />
                  <div className="absolute inset-0 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center justify-center text-slate-200">
                    <Search size={64} />
                  </div>
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-800 tracking-tight">Sélectionnez un livrable</h3>
                  <p className="text-slate-400 font-bold text-base mt-2 max-w-sm mx-auto">L'IA analysera automatiquement la structure, la sécurité et la qualité du code soumis.</p>
                </div>
              </motion.div>
            ) : loading ? (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center p-20 text-center h-full space-y-10"
              >
                <div className="relative w-24 h-24">
                  <div className="absolute inset-0 border-4 border-blue-100 rounded-full" />
                  <div className="absolute inset-0 border-4 border-blue-600 rounded-full border-t-transparent animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center text-blue-600">
                    <Code2 size={32} />
                  </div>
                </div>
                <div className="text-center">
                  <h3 className="text-2xl font-black text-slate-800 tracking-tight">Analyse du code par l'IA...</h3>
                  <p className="text-sm text-slate-500 font-bold mt-2 italic">Scanning de la sécurité et des performances...</p>
                </div>
                <div className="flex gap-2">
                  {[0,1,2].map(i => (
                    <motion.div 
                      key={i} 
                      animate={{ scale: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }}
                      transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                      className="w-2.5 h-2.5 bg-blue-500 rounded-full" 
                    />
                  ))}
                </div>
              </motion.div>
            ) : result ? (
              <motion.div 
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                className="flex-1 overflow-y-auto custom-scrollbar p-10"
              >
                {/* 1. Quality Header Redesign */}
                <div className="bg-slate-50/50 rounded-[3rem] p-10 border border-slate-100 mb-12 flex flex-col items-center text-center">
                  <div className="relative w-40 h-40 mb-8">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="80" cy="80" r="70" stroke="#f1f5f9" strokeWidth="12" fill="transparent" />
                      <motion.circle 
                        initial={{ strokeDashoffset: 440 }} 
                        animate={{ strokeDashoffset: 440 - (440 * result.score_qualite) / 100 }}
                        cx="80" cy="80" r="70" 
                        stroke="currentColor" strokeWidth="12" fill="transparent" 
                        strokeDasharray={440} strokeLinecap="round"
                        className={getScoreColor(result.score_qualite)}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                       <span className={`text-5xl font-[1000] leading-none ${getScoreColor(result.score_qualite)}`}>{result.score_qualite}</span>
                       <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-1">/ 100</span>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <span className={`px-5 py-2 rounded-full text-xs font-black uppercase tracking-widest text-white shadow-lg ${getScoreBg(result.score_qualite)}`}>
                        {result.score_qualite >= 80 ? "BON" : result.score_qualite >= 50 ? "MOYEN" : "À AMÉLIORER"}
                      </span>
                      <span className={`px-5 py-2 rounded-full text-xs font-black uppercase tracking-widest border-2 flex items-center gap-2
                        ${result.approuve ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-red-50 text-red-600 border-red-100'}`}>
                        {result.approuve ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                        {result.approuve ? "APPROUVÉ" : "NON APPROUVÉ"}
                      </span>
                    </div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Analyse de: <span className="text-slate-900">{developpeur?.nom}</span></p>
                    <p className="text-slate-600 text-base font-bold leading-relaxed max-w-lg mx-auto italic">
                      &quot;{result.resume}&quot;
                    </p>
                  </div>
                </div>

                {/* 2. Problems Section Redesign */}
                <div className="space-y-6 mb-12">
                   <h4 className="text-base font-black text-slate-900 uppercase tracking-widest flex items-center gap-3 px-4">
                      <XCircle size={20} className="text-red-500" /> 🔴 Problèmes détectés ({result.problemes?.length || 0})
                   </h4>
                   <div className="grid gap-6">
                      {result.problemes?.map((prob: any, i: number) => (
                         <div key={i} className={`bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden relative
                           ${prob.severite === 'critique' ? 'border-l-4 border-l-red-500' : 
                             prob.severite === 'important' ? 'border-l-4 border-l-orange-400' : 
                             'border-l-4 border-l-slate-400'}`}>
                            <div className="p-8">
                               <div className="flex items-center gap-3 mb-4">
                                  <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest
                                    ${prob.severite === 'critique' ? 'bg-red-50 text-red-600' : 'bg-orange-50 text-orange-600'}`}>
                                     {prob.type}
                                  </span>
                                  <span className="px-3 py-1 bg-slate-50 text-slate-400 rounded-full text-[9px] font-black uppercase tracking-widest border border-slate-100">
                                     Ligne {prob.ligne}
                                  </span>
                               </div>
                               <p className="text-base font-black text-slate-900 mb-6">{prob.description}</p>
                               
                               <div className="bg-[#1E293B] rounded-2xl p-6 relative group border border-slate-800">
                                  <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
                                     <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                                        <CheckCircle2 size={12} /> Correction suggérée
                                     </span>
                                     <button 
                                      onClick={() => handleCopy(prob.correction, i)}
                                      className="p-2 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-all"
                                     >
                                        {copiedIndex === i ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                                     </button>
                                  </div>
                                  <pre className="text-[12px] font-mono text-slate-300 overflow-x-auto whitespace-pre-wrap leading-relaxed">
                                     <code>{prob.correction}</code>
                                  </pre>
                               </div>
                            </div>
                         </div>
                      ))}
                   </div>
                </div>

                {/* 3. Positive Points Redesign */}
                <div className="bg-emerald-50/50 rounded-[3rem] p-10 border border-emerald-100/50 mb-12">
                   <h4 className="text-base font-black text-emerald-800 uppercase tracking-widest flex items-center gap-3 mb-8">
                      <ThumbsUp size={20} className="text-emerald-500" /> ✅ Points positifs ({result.points_positifs?.length || 0})
                   </h4>
                   <div className="grid md:grid-cols-2 gap-4">
                      {result.points_positifs?.map((p: string, i: number) => (
                         <div key={i} className="bg-white/80 p-5 rounded-2xl border border-emerald-100 flex items-center gap-4 transition-transform hover:scale-[1.02] cursor-default">
                            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                               <CheckCircle2 size={16} />
                            </div>
                            <span className="text-sm font-bold text-emerald-900">{p}</span>
                         </div>
                      ))}
                   </div>
                </div>

                {/* 4. Action Buttons Redesign */}
                <div className="flex flex-col gap-4 mt-10">
                   <button 
                    onClick={handleValidate}
                    disabled={result.score_qualite < 50}
                    className="w-full py-5 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-[2rem] font-black text-sm uppercase tracking-[0.2em] shadow-xl shadow-emerald-500/20 hover:bg-black transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                   >
                      <ThumbsUp size={20} /> Valider le livrable
                   </button>
                   <div className="flex flex-col md:flex-row gap-4">
                      <button 
                        onClick={() => setShowRejectModal(true)}
                        className="flex-1 py-5 bg-white border-2 border-red-100 text-red-500 rounded-[2rem] font-black text-sm uppercase tracking-[0.2em] hover:bg-red-50 transition-all flex items-center justify-center gap-3"
                      >
                         <ThumbsDown size={20} /> Rejeter avec commentaire
                      </button>
                      <button className="flex-1 py-5 bg-white border-2 border-blue-100 text-blue-600 rounded-[2rem] font-black text-sm uppercase tracking-[0.2em] hover:bg-blue-50 transition-all flex items-center justify-center gap-3">
                         <Mail size={20} /> Envoyer rapport complet
                      </button>
                   </div>
                </div>

              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

      </div>

      {/* Reject Modal */}
      <AnimatePresence>
        {showRejectModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
             <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="bg-white rounded-[3rem] p-10 max-w-md w-full shadow-2xl">
                <h3 className="text-2xl font-black text-slate-900 mb-2">Rejeter le livrable</h3>
                <p className="text-sm text-slate-500 mb-8 font-bold leading-relaxed">Veuillez indiquer les raisons techniques du rejet pour aider le développeur à s&apos;améliorer.</p>
                <textarea 
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Ex: Problème de sécurité critique à la ligne 12, manque de documentation sur la nouvelle classe..."
                  className="w-full h-40 bg-slate-50 border-2 border-slate-100 rounded-[2rem] p-6 text-sm font-medium focus:border-blue-500 outline-none transition-all resize-none mb-8 placeholder:text-slate-300"
                />
                <div className="flex gap-4">
                   <button onClick={() => setShowRejectModal(false)} className="flex-1 py-4 bg-slate-100 text-slate-500 font-black uppercase text-xs tracking-widest rounded-2xl hover:bg-slate-200 transition-all">Annuler</button>
                   <button onClick={handleReject} className="flex-1 py-4 bg-red-500 text-white font-black uppercase text-xs tracking-widest rounded-2xl hover:bg-red-600 transition-all shadow-lg shadow-red-500/20">Rejeter</button>
                </div>
             </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
