"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useAppData } from "@/context/AppDataContext"
import {
  ShieldAlert, AlertTriangle, CheckCircle2, Loader2,
  ChevronDown, ChevronUp, RefreshCw, Download, Users,
  Calendar, Activity, Rocket, Bot, Lightbulb, BarChart3,
  FileText, Clock, MessageSquare, Mail
} from "lucide-react"

// ─── Problem Generator ───────────────────────────────────────────────────────

const getProjectProblems = (projet: any, taches: any[], membres: any[]) => {
  const problems: any[] = []
  const today = new Date()
  const deadline = new Date(projet.deadline)
  const daysLeft = Math.ceil((deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  const projectTasks = taches.filter(t => t.projet_id === projet.id)
  const projectMembers = membres.filter(m => projet.membres?.includes(m.id))

  if (projet.progression < 40 && daysLeft < 30 && projet.statut === 'en_cours') {
    problems.push({
      niveau: 'critique',
      titre: 'Retard critique du projet',
      description: `Seulement ${projet.progression}% complété avec ${daysLeft} jours avant deadline`,
      recommandation: 'Replanifier les sprints et identifier les tâches bloquantes',
      type: 'retard_projet'
    })
  }

  projectMembers.forEach(membre => {
    const lastActivity = new Date(membre.derniere_activite)
    const daysInactive = Math.ceil((today.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24))
    const memberTasks = projectTasks.filter(t => t.assignee_id === membre.id)
    if (daysInactive >= 3 && memberTasks.length > 0) {
      problems.push({
        niveau: daysInactive >= 5 ? 'critique' : 'eleve',
        titre: `Membre inactif: ${membre.nom}`,
        description: `${membre.nom} n'a pas mis à jour ses tâches depuis ${daysInactive} jours`,
        recommandation: `Contacter ${membre.nom} immédiatement et identifier les obstacles`,
        membre_id: membre.id,
        membre_nom: membre.nom,
        membre_initiales: membre.initiales,
        membre_couleur: membre.couleur,
        type: 'inactivite'
      })
    }
  })

  const reviewTasks = projectTasks.filter(t => t.statut === 'review')
  if (reviewTasks.length > 0) {
    problems.push({
      niveau: 'moyen',
      titre: `${reviewTasks.length} tâche(s) en attente de validation`,
      description: `Les tâches suivantes attendent validation: ${reviewTasks.map(t => t.nom).join(', ')}`,
      recommandation: "Valider ou rejeter ces livrables pour débloquer l'équipe",
      type: 'validation_en_attente'
    })
  }

  if (projectTasks.length === 0 && projet.statut !== 'termine') {
    problems.push({
      niveau: 'eleve',
      titre: 'Aucune tâche définie pour ce projet',
      description: "Le projet n'a pas encore de tâches assignées à l'équipe",
      recommandation: "Utiliser l'Agent Planning pour générer le planning et les tâches",
      type: 'pas_de_taches'
    })
  }

  projectMembers.forEach(membre => {
    const activeTasks = projectTasks.filter(t =>
      t.assignee_id === membre.id &&
      ['todo', 'in_progress', 'review'].includes(t.statut)
    )
    if (activeTasks.length >= 4) {
      problems.push({
        niveau: 'eleve',
        titre: `Surcharge de travail: ${membre.nom}`,
        description: `${membre.nom} a ${activeTasks.length} tâches actives simultanément`,
        recommandation: `Redistribuer ${activeTasks.length - 2} tâches vers les membres disponibles`,
        membre_nom: membre.nom,
        type: 'surcharge'
      })
    }
  })

  const positifs: string[] = []
  const doneTasks = projectTasks.filter(t => t.statut === 'done')
  if (doneTasks.length > 0) positifs.push(`${doneTasks.length} tâche(s) terminées avec succès`)
  if (projet.progression >= 60) positifs.push(`Bonne progression globale (${projet.progression}%)`)
  if (daysLeft > 30) positifs.push(`Deadline confortable — encore ${daysLeft} jours`)

  const critiques = problems.filter(p => p.niveau === 'critique').length
  const eleves = problems.filter(p => p.niveau === 'eleve').length
  const moyens = problems.filter(p => p.niveau === 'moyen').length
  const riskScore = Math.min(100, (critiques * 35) + (eleves * 20) + (moyens * 10))

  return { problems, riskScore, positifs }
}

// ─── Project Risk Card ───────────────────────────────────────────────────────

function ProjectRiskCard({ projet, taches, membres, index, addNotification }: any) {
  const [expanded, setExpanded] = useState(false)
  const { problems, riskScore, positifs } = getProjectProblems(projet, taches, membres)
  const projectTasks = taches.filter((t: any) => t.projet_id === projet.id)
  const projectMembers = membres.filter((m: any) => projet.membres?.includes(m.id))
  const today = new Date()
  const daysLeft = Math.ceil((new Date(projet.deadline).getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  const activeTasks = projectTasks.filter((t: any) => t.statut !== 'done')
  const doneTasks = projectTasks.filter((t: any) => t.statut === 'done')
  const lateTasks = projectTasks.filter((t: any) => {
    const dl = new Date(t.deadline)
    return dl < today && t.statut !== 'done'
  })

  const riskColor = riskScore >= 60 ? '#EF4444' : riskScore >= 30 ? '#F59E0B' : '#10B981'
  const riskBg = riskScore >= 60 ? 'bg-red-50 text-red-600' : riskScore >= 30 ? 'bg-orange-50 text-orange-600' : 'bg-emerald-50 text-emerald-600'
  const critBadge = problems.some(p => p.niveau === 'critique') ? 'CRITIQUE' : problems.some(p => p.niveau === 'eleve') ? 'ÉLEVÉ' : 'MODÉRÉ'
  const critBg = problems.some(p => p.niveau === 'critique') ? 'bg-red-100 text-red-700' : problems.some(p => p.niveau === 'eleve') ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'

  const niveauIcon = (n: string) => n === 'critique' ? '🔴' : n === 'eleve' ? '🟡' : '🟢'

  const handleMeetingInvite = (membre_id: string, membre_nom: string, task_titre: string) => {
    addNotification({
      pour: membre_id,
      type: 'invitation_reunion',
      titre: '📅 Réunion demandée par Aziz',
      message: `Bonjour, je souhaite organiser une réunion urgente concernant la tâche "${task_titre}". Êtes-vous disponible ?`,
      date: new Date().toISOString(),
      lu: false
    })
    alert(`📅 Invitation à une réunion envoyée à ${membre_nom}`)
  }

  const domainEmoji: Record<string, string> = {
    'Intelligence Artificielle': '🤖',
    'Développement Web': '🌐',
    'Design & Infographie': '🎨',
    'Jeux Vidéo': '🎮',
    'Animation 2D/3D': '🎬',
    'Architecture 3D': '🏗️',
    'VR / AR': '🥽',
  }
  const emoji = domainEmoji[projet.domaine] || '📁'

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden"
    >
      {/* Card Header - always visible */}
      <div
        className="flex items-center gap-4 p-6 cursor-pointer hover:bg-slate-50/50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="text-3xl w-12 h-12 flex items-center justify-center bg-slate-50 rounded-2xl shrink-0">{emoji}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-black text-[#0F172A] text-sm truncate">{projet.nom}</h4>
            <span className="text-[9px] font-black px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full uppercase tracking-widest shrink-0">{projet.domaine}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${riskScore}%`, backgroundColor: riskColor }}
              />
            </div>
            <span className="text-xs font-black text-slate-400">{riskScore}%</span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={`text-[9px] font-black px-2 py-1 rounded-full ${riskBg}`}>{riskScore}% RISQUE</span>
          <span className={`text-[9px] font-black px-2 py-1 rounded-full ${critBg}`}>{critBadge}</span>
          <div className="w-6 h-6 flex items-center justify-center text-slate-400">
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </div>
        </div>
      </div>

      {/* Expanded Content */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-6 border-t border-slate-100 pt-6 space-y-6">

              {/* Problems */}
              {problems.length > 0 && (
                <div>
                  <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">🔴 Problèmes détectés</h5>
                  <div className="space-y-3">
                    {problems.map((p, i) => (
                      <div key={i} className={`rounded-2xl p-4 border ${
                        p.niveau === 'critique' ? 'bg-red-50 border-red-100' :
                        p.niveau === 'eleve' ? 'bg-orange-50 border-orange-100' :
                        'bg-blue-50 border-blue-100'
                      }`}>
                        <div className="flex items-start gap-3">
                          <span className="text-lg mt-0.5">{niveauIcon(p.niveau)}</span>
                          <div className="flex-1">
                            <p className="font-black text-[#0F172A] text-sm">{p.titre}</p>
                            <p className="text-xs text-slate-500 mt-1 leading-relaxed">{p.description}</p>
                            {p.membre_nom && (
                              <div className="flex items-center gap-2 mt-2">
                                <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[8px] font-black" style={{ backgroundColor: p.membre_couleur || '#06B6D4' }}>{p.membre_initiales || p.membre_nom.charAt(0)}</div>
                                <span className="text-xs font-bold text-slate-600">{p.membre_nom}</span>
                              </div>
                            )}
                            <div className="mt-3 bg-teal-50 border border-teal-100 rounded-xl p-3">
                              <p className="text-xs text-teal-700 font-semibold">💡 Action: {p.recommandation}</p>
                            </div>
                            {p.type === 'inactivite' && p.membre_id && (
                              <button
                                onClick={() => handleMeetingInvite(p.membre_id, p.membre_nom, p.titre)}
                                className="mt-2 px-4 py-2 bg-rose-500 text-white text-[10px] font-black rounded-xl uppercase tracking-widest hover:bg-rose-600 transition-all flex items-center gap-2"
                              >
                                <Calendar size={12} /> Organiser une réunion
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Metrics */}
              <div>
                <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">📈 Métriques du projet</h5>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { label: 'Progression', value: `${projet.progression}%`, color: projet.progression >= 60 ? 'text-emerald-600' : 'text-orange-600' },
                    { label: 'Jours restants', value: `${daysLeft}j`, color: daysLeft < 14 ? 'text-red-600' : daysLeft < 30 ? 'text-orange-600' : 'text-emerald-600' },
                    { label: 'Tâches en retard', value: `${lateTasks.length}`, color: lateTasks.length > 0 ? 'text-red-600' : 'text-emerald-600' },
                    { label: 'Membres actifs', value: `${projectMembers.length}/${projectMembers.length}`, color: 'text-[#06B6D4]' }
                  ].map((m, i) => (
                    <div key={i} className="bg-slate-50 rounded-xl p-3 text-center border border-slate-100">
                      <p className={`text-xl font-black ${m.color}`}>{m.value}</p>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">{m.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Positifs */}
              {positifs.length > 0 && (
                <div>
                  <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">✅ Points positifs</h5>
                  <div className="space-y-2">
                    {positifs.map((pos, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 rounded-xl px-4 py-2 border border-emerald-100">
                        <CheckCircle2 size={14} className="shrink-0" />
                        {pos}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {problems.length === 0 && (
                <div className="flex items-center gap-3 bg-emerald-50 rounded-2xl px-5 py-4 border border-emerald-100">
                  <CheckCircle2 size={20} className="text-emerald-500 shrink-0" />
                  <p className="text-sm font-bold text-emerald-700">Aucun risque détecté — Projet en bonne santé !</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// ─── Main Component ─────────────────────────────────────────────────────────

export default function AgentRisque() {
  const { appData, addNotification } = useAppData()
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<any>(null)
  const [lastAnalyzed, setLastAnalyzed] = useState<Date | null>(null)

  const computeGlobalScore = () => {
    let totalCritiques = 0, totalEleves = 0, totalMoyens = 0
    appData.projets.forEach(projet => {
      const { problems } = getProjectProblems(projet, appData.taches, appData.membres)
      totalCritiques += problems.filter(p => p.niveau === 'critique').length
      totalEleves += problems.filter(p => p.niveau === 'eleve').length
      totalMoyens += problems.filter(p => p.niveau === 'moyen').length
    })
    const score = Math.min(100, (totalCritiques * 35) + (totalEleves * 20) + (totalMoyens * 10))
    const actionUrgente = totalCritiques > 0
      ? 'Contacter immédiatement les membres inactifs et replanifier les sprints critiques'
      : totalEleves > 0
      ? 'Redistribuer les charges de travail et valider les livrables en attente'
      : 'Poursuivre les efforts actuels — situation sous contrôle'
    return { score, actionUrgente }
  }

  const analyzeRisks = (isAuto = false) => {
    if (!isAuto) setLoading(true)
    setTimeout(() => {
      const { score, actionUrgente } = computeGlobalScore()
      setResults({ score_global: score, action_urgente: actionUrgente })
      setLastAnalyzed(new Date())
      appData.projets.forEach(projet => {
        const { problems } = getProjectProblems(projet, appData.taches, appData.membres)
        problems.filter(p => p.niveau === 'critique').forEach(r => {
          addNotification({
            pour: 'manager1',
            type: 'risque_detecte',
            titre: '⚠️ Risque critique détecté',
            message: `Agent Risque [${projet.nom}]: ${r.description}`,
          })
        })
      })
      if (!isAuto) setLoading(false)
    }, 1200)
  }

  useEffect(() => {
    analyzeRisks(true)
    const interval = setInterval(() => analyzeRisks(true), 300000)
    return () => clearInterval(interval)
  }, [])

  const scoreColor = results ? (results.score_global > 70 ? '#EF4444' : results.score_global > 40 ? '#F59E0B' : '#10B981') : '#10B981'

  return (
    <div className="p-8 space-y-10 bg-slate-50/30">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-red-50 rounded-2xl relative">
            <ShieldAlert size={28} className="text-red-500" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 leading-none">Analyse des Risques</h1>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2 flex items-center gap-2">
              <RefreshCw size={10} className="animate-spin" /> Actualisation automatique active
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-teal-50 border-2 border-teal-100 rounded-xl px-4 py-2 text-sm font-black text-teal-700 flex items-center gap-2">
            <Activity size={14} className="animate-pulse" /> TOUS LES PROJETS
          </div>
          <button onClick={() => analyzeRisks()} className="p-3 bg-white border-2 border-slate-100 text-slate-400 rounded-xl hover:text-teal-500 hover:border-teal-100 transition-all shadow-sm" title="Relancer l'analyse">
            <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {loading && !results ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-6">
          <div className="relative w-24 h-24">
            <div className="absolute inset-0 border-4 border-teal-100 rounded-full" />
            <div className="absolute inset-0 border-4 border-teal-500 rounded-full border-t-transparent animate-spin" />
            <Bot size={32} className="absolute inset-0 m-auto text-teal-500" />
          </div>
          <div className="text-center">
            <h3 className="text-lg font-black text-slate-900">L'Agent Risque analyse vos projets...</h3>
            <p className="text-sm text-slate-500 font-bold mt-1">Détection des retards, inactivités et surcharges</p>
          </div>
        </div>
      ) : results && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-10">

          {/* Score Header */}
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 bg-white rounded-[3rem] p-10 border border-slate-100 shadow-xl flex flex-col items-center justify-center text-center">
              <div className="relative w-48 h-48 mb-6">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="96" cy="96" r="85" stroke="#f1f5f9" strokeWidth="14" fill="transparent" />
                  <motion.circle
                    initial={{ strokeDashoffset: 534 }}
                    animate={{ strokeDashoffset: 534 - (534 * results.score_global) / 100 }}
                    cx="96" cy="96" r="85"
                    stroke={scoreColor}
                    strokeWidth="14" fill="transparent" strokeDasharray="534" strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-5xl font-[1000] text-slate-900 leading-none">{results.score_global}</span>
                  <span className="text-sm font-black text-slate-400 uppercase tracking-widest mt-1">/ 100</span>
                </div>
              </div>
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">NIVEAU DE RISQUE GLOBAL</h3>
              <span className={`px-6 py-2 rounded-full font-black text-sm uppercase tracking-widest ${
                results.score_global > 70 ? "bg-red-50 text-red-600" :
                results.score_global > 40 ? "bg-orange-50 text-orange-600" :
                "bg-emerald-50 text-emerald-600"
              }`}>
                {results.score_global > 70 ? "CRITIQUE" : results.score_global > 40 ? "MOYEN" : "FAIBLE"}
              </span>
              <p className="text-[10px] text-slate-400 font-bold mt-6">
                Dernière analyse: {lastAnalyzed ? lastAnalyzed.toLocaleTimeString('fr-FR') : 'En cours'}
              </p>
            </div>

            <div className="lg:col-span-2 bg-gradient-to-br from-teal-500 to-blue-600 rounded-[3rem] p-10 text-white shadow-xl shadow-teal-500/20 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32" />
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
                    <Rocket size={20} className="text-white" />
                  </div>
                  <h3 className="text-xs font-black uppercase tracking-[0.2em] text-teal-100">Action Urgente recommandée</h3>
                </div>
                <p className="text-3xl font-[1000] leading-tight mb-8">{results.action_urgente}</p>
                <div className="flex flex-wrap gap-3">
                  <div className="px-4 py-2 bg-white/10 rounded-full backdrop-blur-md border border-white/20 text-xs font-black uppercase tracking-widest flex items-center gap-2">
                    <Mail size={14} /> Alertes envoyées
                  </div>
                  <div className="px-4 py-2 bg-emerald-500 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-2 shadow-lg">
                    <CheckCircle2 size={14} /> Analyse complète
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Per-Project Cards */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 px-2">
              <BarChart3 size={20} className="text-teal-500" />
              <h3 className="text-base font-black text-slate-900 uppercase tracking-widest">📊 ÉTAT DES RISQUES PAR PROJET</h3>
            </div>
            {appData.projets.map((projet, i) => (
              <ProjectRiskCard
                key={projet.id}
                projet={projet}
                taches={appData.taches}
                membres={appData.membres}
                index={i}
                addNotification={addNotification}
              />
            ))}
          </div>

          {/* Footer Actions */}
          <div className="flex gap-4 pt-6 border-t border-slate-100">
            <button onClick={() => analyzeRisks()} className="flex-1 py-4 bg-teal-500 text-white rounded-2xl font-black text-sm uppercase tracking-[0.2em] shadow-xl shadow-teal-500/20 hover:bg-black transition-all">
              Relancer l'analyse complète
            </button>
            <button className="flex-1 py-4 bg-white border-2 border-slate-100 text-slate-400 rounded-2xl font-black text-sm uppercase tracking-[0.2em] hover:bg-slate-50 transition-all flex items-center justify-center gap-3">
              <Download size={20} /> Exporter rapport PDF
            </button>
          </div>
        </motion.div>
      )}
    </div>
  )
}
