"use client"

import React, { useMemo, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { CheckCircle2, ChevronLeft, ChevronRight, Download, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { useAppData, type Projet } from "@/context/AppDataContext"

type WizardForm = {
  nom: string
  description: string
  domaine: string
  budget: string
  dateDebut: string
  deadline: string
  membres: string[]
}

type CahierDesCharges = {
  titre: string
  date: string
  projet: string
  domaine: string
  version: string
  auteur: string
  description: string
  requirements_fonctionnels: string[]
  requirements_non_fonctionnels: string[]
  stack_technique: string
  planning: {
    duree_semaines: number
    nb_sprints: number
    nb_membres: number
    date_debut: string
    date_fin: string
  }
  budget: {
    total: number
    dev: number
    design: number
    tests: number
    deploy: number
  }
  risques: { risque: string; probabilite: string; mitigation: string }[]
}

const DOMAINS = [
  "Design & Infographie",
  "Jeux Vidéo",
  "Animation 2D/3D",
  "Architecture 3D",
  "Développement Web",
  "VR/AR",
  "Intelligence Artificielle",
]

const ANALYSIS_STEPS = [
  "📋 Agent Analyse — Lecture des besoins...",
  "🔧 Extraction des requirements fonctionnels...",
  "📅 Génération du planning Scrum...",
  "⚠️ Analyse des risques initiaux...",
  "📄 Rédaction du cahier des charges...",
  "✅ Cahier des charges généré !",
]

const CDC_BY_DOMAIN: Record<string, { reqs: string[]; stack: string }> = {
  "Intelligence Artificielle": {
    reqs: [
      "Système multi-agents avec orchestration n8n",
      "Intégration LLM Groq/OpenAI via LangChain",
      "API REST FastAPI pour exposition des agents",
      "Dashboard temps réel des résultats IA",
      "Gestion erreurs et fallback automatique",
      "Authentification JWT sécurisée",
      "Export résultats en PDF",
      "Monitoring et logging des agents",
    ],
    stack: "React + FastAPI + LangChain + Groq + MongoDB + Docker",
  },
  "Développement Web": {
    reqs: [
      "Interface responsive (mobile/tablet/desktop)",
      "Authentification sécurisée multi-rôles",
      "Dashboard administrateur complet",
      "API REST documentée Swagger/OpenAPI",
      "Optimisation SEO (Lighthouse > 90)",
      "Notifications temps réel WebSocket",
      "Gestion médias et fichiers",
      "Tests unitaires coverage > 80%",
    ],
    stack: "Next.js + Tailwind + FastAPI + PostgreSQL + Vercel",
  },
  "Animation 2D/3D": {
    reqs: [
      "Pipeline production 3D optimisé",
      "Bibliothèque assets et ressources",
      "Versioning fichiers de projet",
      "Collaboration temps réel entre artistes",
      "Export multi-format (MP4, WebM, PNG)",
      "Prévisualisation temps réel rendus",
      "Intégration IA génération textures",
      "Gestion licences et droits auteur",
    ],
    stack: "Blender + Unity + React (interface) + Node.js + MongoDB",
  },
  "Architecture 3D": {
    reqs: [
      "Modélisation BIM précise",
      "Rendu photoréaliste temps réel",
      "Collaboration multi-utilisateurs",
      "Import/Export IFC, DWG, OBJ",
      "Visite virtuelle immersive",
      "Calculs structures automatisés",
      "Bibliothèque matériaux et textures",
      "Documentation technique automatique",
    ],
    stack: "Revit + Archicad + Twinmotion + React (interface web)",
  },
  "Design & Infographie": {
    reqs: [
      "Bibliothèque templates graphiques",
      "Outils collaboration temps réel",
      "Versioning créations (Git-like)",
      "Export multi-format (PDF, PNG, SVG)",
      "Intégration Adobe Creative Suite",
      "Portfolio en ligne",
      "Validation et approbation client",
      "Gestion droits et licences",
    ],
    stack: "React + Node.js + MongoDB + Cloudinary + Vercel",
  },
  "Jeux Vidéo": {
    reqs: [
      "Moteur jeu intégré (Unity/Unreal)",
      "Pipeline CI/CD builds automatiques",
      "Versioning Git-LFS gros fichiers",
      "Analytics et métriques joueurs",
      "Mises à jour OTA en ligne",
      "Achievements et leaderboards",
      "Support multi-plateforme",
      "Tests automatisés gameplay",
    ],
    stack: "Unity/Unreal + React (dashboard) + Node.js + PostgreSQL",
  },
  "VR/AR": {
    reqs: [
      "Environnements 3D interactifs temps réel",
      "Support casques VR (Meta Quest, HTC Vive)",
      "Tracking mouvement précis",
      "Objets AR géolocalisés",
      "Rendu spatial optimisé (<20ms latence)",
      "Interaction physique réaliste",
      "Partage expériences multi-utilisateurs",
      "Export WebXR pour navigateur",
    ],
    stack: "Three.js/WebXR + React + Unity + Node.js + WebRTC",
  },
}

function ProgressBar({ step }: { step: number }) {
  return (
    <div className="flex gap-2">
      {[1, 2, 3].map((s) => (
        <div
          key={s}
          className={`h-1.5 w-16 rounded-full ${s <= step ? "bg-[#06B6D4]" : "bg-slate-200"}`}
        />
      ))}
    </div>
  )
}

export default function NewProjectWizard({ showModal, setShowModal }: { showModal: boolean; setShowModal: (v: boolean) => void }) {
  const router = useRouter()
  const { appData, addProjet, addTache, addNotification } = useAppData()

  const [step, setStep] = useState(1)
  const [form, setForm] = useState<WizardForm>({
    nom: "",
    description: "",
    domaine: "Intelligence Artificielle",
    budget: "",
    dateDebut: "",
    deadline: "",
    membres: [],
  })
  const [analyzing, setAnalyzing] = useState(false)
  const [analysisStep, setAnalysisStep] = useState(0)
  const [cdc, setCdc] = useState<CahierDesCharges | null>(null)

  const selectedMembers = useMemo(
    () => appData.membres.filter((m: any) => form.membres.includes(m.id)),
    [appData.membres, form.membres]
  )

  const close = () => {
    setShowModal(false)
    setStep(1)
    setAnalyzing(false)
    setAnalysisStep(0)
    setCdc(null)
    setForm({
      nom: "",
      description: "",
      domaine: "Intelligence Artificielle",
      budget: "",
      dateDebut: "",
      deadline: "",
      membres: [],
    })
  }

  const validateStep1 = () => {
    if (!form.nom.trim()) return false
    if (!form.description.trim()) return false
    if (!form.domaine) return false
    if (!form.dateDebut) return false
    if (!form.deadline) return false
    return true
  }

  const toggleMember = (id: string) => {
    setForm((prev) => ({
      ...prev,
      membres: prev.membres.includes(id) ? prev.membres.filter((x) => x !== id) : [...prev.membres, id],
    }))
  }

  const launchAnalysis = async () => {
    setAnalyzing(true)
    setAnalysisStep(0)

    for (let i = 0; i < ANALYSIS_STEPS.length; i++) {
      setAnalysisStep(i + 1)
      await new Promise((r) => setTimeout(r, 1500))
    }

    const domainData = CDC_BY_DOMAIN[form.domaine] || CDC_BY_DOMAIN["Développement Web"]
    const dureeWeeks = Math.max(
      1,
      Math.ceil((new Date(form.deadline).getTime() - new Date(form.dateDebut).getTime()) / (7 * 24 * 60 * 60 * 1000))
    )

    const totalBudget = parseInt(form.budget) || 0

    const generatedCdc: CahierDesCharges = {
      titre: `Cahier des Charges — ${form.nom}`,
      date: new Date().toLocaleDateString("fr-FR"),
      projet: form.nom,
      domaine: form.domaine,
      version: "1.0",
      auteur: "Agent Analyse IA — NETINFO Nabeul 2026",
      description: form.description,
      requirements_fonctionnels: domainData.reqs,
      requirements_non_fonctionnels: [
        "Performance: temps réponse < 2 secondes",
        "Sécurité: SSL/TLS + authentification JWT",
        "Disponibilité: 99.9% uptime",
        "Scalabilité: architecture microservices",
        "Tests: coverage > 80%",
        "Responsive: mobile + desktop",
      ],
      stack_technique: domainData.stack,
      planning: {
        duree_semaines: dureeWeeks,
        nb_sprints: Math.ceil(dureeWeeks / 2),
        nb_membres: form.membres.length,
        date_debut: form.dateDebut,
        date_fin: form.deadline,
      },
      budget: {
        total: totalBudget,
        dev: Math.round(totalBudget * 0.6),
        design: Math.round(totalBudget * 0.15),
        tests: Math.round(totalBudget * 0.1),
        deploy: Math.round(totalBudget * 0.15),
      },
      risques: [
        { risque: "Retard livraison", probabilite: "Moyenne", mitigation: "Suivi hebdomadaire" },
        { risque: "Dépassement budget", probabilite: "Faible", mitigation: "Suivi mensuel" },
        { risque: "Ressources insuffisantes", probabilite: "Faible", mitigation: "Équipe dédiée" },
      ],
    }

    setCdc(generatedCdc)
    setAnalyzing(false)
  }

  const downloadPdf = async () => {
    if (!cdc) return
    const { jsPDF } = await import("jspdf/dist/jspdf.es.min")

    const doc = new jsPDF({ unit: "pt", format: "a4" })

    const left = 40
    let y = 60

    doc.setFont("helvetica", "bold")
    doc.setFontSize(18)
    doc.text(cdc.titre, left, y)

    y += 24
    doc.setFont("helvetica", "normal")
    doc.setFontSize(10)
    doc.text(`Version: ${cdc.version} — ${cdc.date}`, left, y)
    y += 18
    doc.text(`Auteur: ${cdc.auteur}`, left, y)

    y += 22
    doc.setFont("helvetica", "bold")
    doc.setFontSize(12)
    doc.text("1. Description", left, y)
    y += 14
    doc.setFont("helvetica", "normal")
    doc.setFontSize(10)
    const descLines = doc.splitTextToSize(cdc.description || "", 520)
    doc.text(descLines, left, y)
    y += descLines.length * 12 + 10

    doc.setFont("helvetica", "bold")
    doc.setFontSize(12)
    doc.text("2. Requirements fonctionnels", left, y)
    y += 14
    doc.setFont("helvetica", "normal")
    doc.setFontSize(10)
    cdc.requirements_fonctionnels.forEach((r, i) => {
      const lines = doc.splitTextToSize(`${i + 1}. ${r}`, 520)
      doc.text(lines, left, y)
      y += lines.length * 12
      if (y > 760) {
        doc.addPage()
        y = 60
      }
    })

    y += 10
    doc.setFont("helvetica", "bold")
    doc.setFontSize(12)
    doc.text("3. Stack technique", left, y)
    y += 14
    doc.setFont("helvetica", "normal")
    doc.setFontSize(10)
    doc.text(cdc.stack_technique, left, y)

    y += 22
    doc.setFont("helvetica", "bold")
    doc.setFontSize(12)
    doc.text("4. Planning", left, y)
    y += 14
    doc.setFont("helvetica", "normal")
    doc.setFontSize(10)
    doc.text(
      `Durée: ${cdc.planning.duree_semaines} semaines — Sprints: ${cdc.planning.nb_sprints} — Membres: ${cdc.planning.nb_membres}`,
      left,
      y
    )

    y += 22
    doc.setFont("helvetica", "bold")
    doc.setFontSize(12)
    doc.text("5. Budget", left, y)
    y += 14
    doc.setFont("helvetica", "normal")
    doc.setFontSize(10)
    doc.text(
      `Total: ${cdc.budget.total} DT — Dev: ${cdc.budget.dev} — Design: ${cdc.budget.design} — Tests: ${cdc.budget.tests} — Déploiement: ${cdc.budget.deploy}`,
      left,
      y
    )

    doc.save(`cahier-des-charges-${cdc.projet}.pdf`)
  }

  const autoGenerateTasks = (projectId: string) => {
    const templates: Record<string, { nom: string; priorite: any; jours: number }[]> = {
      "Intelligence Artificielle": [
        { nom: "Initialiser projet agents (FastAPI)", priorite: "urgent", jours: 2 },
        { nom: "Intégrer LangChain + provider LLM", priorite: "urgent", jours: 3 },
        { nom: "Dashboard résultats IA", priorite: "haute", jours: 4 },
      ],
      "Développement Web": [
        { nom: "Maquettes UI/UX", priorite: "urgent", jours: 2 },
        { nom: "Auth + rôles", priorite: "urgent", jours: 3 },
        { nom: "CRUD + Dashboard", priorite: "haute", jours: 4 },
      ],
    }

    const list = templates[form.domaine] || templates["Développement Web"]
    const assignees = form.membres.length ? form.membres : ["m2"]

    list.forEach((t, idx) => {
      addTache({
        id: `t${Date.now()}_${idx}`,
        nom: t.nom,
        description: `Tâche générée automatiquement pour le projet ${form.nom}`,
        projet_id: projectId,
        sprint_id: null,
        assignee_id: assignees[idx % assignees.length],
        priorite: t.priorite,
        statut: "todo",
        estimation_jours: t.jours,
        deadline: form.deadline,
        sous_taches: [],
        commentaires: [],
        livrable: null,
        date_creation: new Date().toISOString(),
      } as any)
    })
  }

  const createProject = () => {
    const newProject: Projet = {
      id: `p${Date.now()}`,
      nom: form.nom,
      description: form.description,
      domaine: form.domaine,
      budget: parseInt(form.budget) || 0,
      dateDebut: form.dateDebut,
      deadline: form.deadline,
      membres: form.membres,
      statut: "planification" as any,
      progression: 0,
      jalons: [],
      sprints: [],
      risques: [],
      createdAt: new Date().toISOString(),
    }

    addProjet(newProject)
    autoGenerateTasks(newProject.id)

    addNotification({
      pour: "manager1",
      type: "projet_cree",
      titre: "✅ Projet créé",
      message: `Le projet "${newProject.nom}" a été créé avec succès.`,
      date: new Date().toISOString(),
      lu: false,
    })

    close()
    router.push(`/projects/${newProject.id}`)
  }

  if (!showModal) return null

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#0F172A]/80" onClick={close} />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="relative bg-white w-full max-w-[600px] rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden max-h-[90vh] flex flex-col"
      >
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <ProgressBar step={step} />
          <button onClick={close} className="p-2 rounded-xl hover:bg-slate-50 text-slate-400">
            <X size={20} />
          </button>
        </div>

        <div className="p-8 overflow-y-auto custom-scrollbar flex-1">
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-black text-[#0F172A]">📝 Nouveau Projet — Étape 1/3</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nom du projet*</label>
                  <input
                    value={form.nom}
                    onChange={(e) => setForm({ ...form, nom: e.target.value })}
                    className="w-full rounded-2xl border border-slate-100 bg-white p-4 text-sm font-bold"
                    required
                  />
                </div>

                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Description détaillée*</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    rows={5}
                    placeholder={`Décrivez votre projet:\n• Objectifs principaux\n• Fonctionnalités souhaitées\n• Utilisateurs cibles\n• Contraintes`}
                    className="w-full rounded-2xl border border-slate-100 bg-white p-4 text-sm font-bold"
                    required
                  />
                </div>

                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Domaine*</label>
                  <select
                    value={form.domaine}
                    onChange={(e) => setForm({ ...form, domaine: e.target.value })}
                    className="w-full rounded-2xl border border-slate-100 bg-white p-4 text-sm font-bold"
                  >
                    {DOMAINS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Budget</label>
                    <div className="flex">
                      <input
                        type="number"
                        value={form.budget}
                        onChange={(e) => setForm({ ...form, budget: e.target.value })}
                        className="flex-1 rounded-l-2xl border border-slate-100 bg-white p-4 text-sm font-bold"
                      />
                      <div className="px-4 flex items-center rounded-r-2xl border border-l-0 border-slate-100 bg-slate-50 text-sm font-black text-slate-400">
                        DT
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Date de début*</label>
                    <input
                      type="date"
                      value={form.dateDebut}
                      onChange={(e) => setForm({ ...form, dateDebut: e.target.value })}
                      className="w-full rounded-2xl border border-slate-100 bg-white p-4 text-sm font-bold"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Deadline*</label>
                  <input
                    type="date"
                    value={form.deadline}
                    onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                    className="w-full rounded-2xl border border-slate-100 bg-white p-4 text-sm font-bold"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => {
                    if (!validateStep1()) return
                    setStep(2)
                  }}
                  className="px-6 py-3 rounded-2xl bg-[#06B6D4] text-white text-xs font-black uppercase tracking-widest shadow-xl shadow-cyan-100"
                >
                  Suivant →
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-black text-[#0F172A]">👥 Sélection équipe — Étape 2/3</h2>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-2">
                  {form.membres.length} membre(s) sélectionné(s)
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {appData.membres.map((m: any) => {
                  const selected = form.membres.includes(m.id)
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleMember(m.id)}
                      className={`text-left p-5 rounded-[1.75rem] border-2 transition-all bg-white ${
                        selected ? "border-[#06B6D4]" : "border-slate-100 hover:border-slate-200"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div
                            className="size-12 rounded-2xl flex items-center justify-center text-white text-sm font-black"
                            style={{ backgroundColor: m.couleur }}
                          >
                            {m.initiales}
                          </div>
                          <div>
                            <p className="font-black text-[#0F172A]">{m.nom}</p>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{m.role}</p>
                            <div className="flex flex-wrap gap-2 mt-2">
                              {(m.skills || []).slice(0, 4).map((s: string) => (
                                <span
                                  key={s}
                                  className="px-2 py-1 rounded-full bg-slate-50 text-slate-500 text-[10px] font-bold"
                                >
                                  {s}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-2">
                          <span
                            className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                              m.disponible
                                ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                                : "bg-amber-50 text-amber-600 border-amber-100"
                            }`}
                          >
                            {m.disponible ? "Disponible" : "Occupé"}
                          </span>
                          {selected && <CheckCircle2 className="text-[#06B6D4]" size={18} />}
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>

              <div className="flex justify-between pt-2">
                <button
                  onClick={() => setStep(1)}
                  className="px-6 py-3 rounded-2xl bg-slate-100 text-slate-600 text-xs font-black uppercase tracking-widest"
                >
                  ← Retour
                </button>
                <button
                  onClick={() => {
                    if (form.membres.length === 0) return
                    setStep(3)
                  }}
                  className="px-6 py-3 rounded-2xl bg-[#06B6D4] text-white text-xs font-black uppercase tracking-widest shadow-xl shadow-cyan-100"
                >
                  Suivant →
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-black text-[#0F172A]">🤖 Analyse IA — Étape 3/3</h2>
              </div>

              <div className="bg-slate-50 border border-slate-100 rounded-[2rem] p-6 space-y-2">
                <p className="text-sm font-black text-[#0F172A]">{form.nom}</p>
                <p className="text-xs text-slate-500 font-bold">Domaine: {form.domaine}</p>
                <p className="text-xs text-slate-500 font-bold">Équipe: {selectedMembers.length} membre(s)</p>
                <p className="text-xs text-slate-500 font-bold">Budget: {form.budget || 0} DT</p>
              </div>

              {!cdc && (
                <button
                  onClick={launchAnalysis}
                  disabled={analyzing}
                  className="w-full py-4 rounded-2xl bg-[#06B6D4] text-white text-sm font-black uppercase tracking-widest shadow-xl shadow-cyan-100 disabled:opacity-50"
                >
                  🚀 Lancer l'Agent Analyse
                </button>
              )}

              {analyzing && (
                <div className="space-y-3">
                  {ANALYSIS_STEPS.map((s, idx) => (
                    <div
                      key={s}
                      className={`p-4 rounded-2xl border ${analysisStep > idx ? "bg-emerald-50 border-emerald-100" : "bg-white border-slate-100"}`}
                    >
                      <p className={`text-sm font-bold ${analysisStep > idx ? "text-emerald-700" : "text-slate-500"}`}>{s}</p>
                    </div>
                  ))}
                </div>
              )}

              {cdc && (
                <div className="space-y-6">
                  <div className="p-6 rounded-[2rem] bg-emerald-50 border border-emerald-100">
                    <p className="text-emerald-700 font-black">✅ Cahier des charges généré !</p>
                    <p className="text-emerald-700/80 text-sm font-bold mt-1">Vous pouvez télécharger le PDF ou créer le projet.</p>
                  </div>

                  <div className="space-y-3">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">📋 Requirements</p>
                    <div className="space-y-2">
                      {cdc.requirements_fonctionnels.map((r) => (
                        <div key={r} className="flex items-center gap-3 p-3 bg-white rounded-2xl border border-slate-100">
                          <input type="checkbox" checked readOnly />
                          <span className="text-sm font-bold text-slate-600">{r}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">🔧 Stack technique</p>
                    <div className="p-4 bg-white border border-slate-100 rounded-2xl">
                      <p className="text-sm font-black text-[#0F172A]">{cdc.stack_technique}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-white border border-slate-100 rounded-2xl">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">📅 Planning</p>
                      <p className="text-sm font-black text-[#0F172A] mt-1">{cdc.planning.nb_sprints} sprints</p>
                      <p className="text-xs text-slate-500 font-bold">{cdc.planning.duree_semaines} semaines</p>
                    </div>
                    <div className="p-4 bg-white border border-slate-100 rounded-2xl">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">💰 Budget</p>
                      <p className="text-sm font-black text-[#0F172A] mt-1">{cdc.budget.total} DT</p>
                      <p className="text-xs text-slate-500 font-bold">Dev: {cdc.budget.dev} DT</p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 pt-2">
                    <button
                      onClick={downloadPdf}
                      className="w-full py-4 rounded-2xl bg-emerald-500 text-white text-xs font-black uppercase tracking-widest shadow-xl shadow-emerald-100 flex items-center justify-center gap-2"
                    >
                      <Download size={16} /> Télécharger le cahier des charges PDF
                    </button>
                    <button
                      onClick={createProject}
                      className="w-full py-4 rounded-2xl bg-[#06B6D4] text-white text-sm font-black uppercase tracking-widest shadow-xl shadow-cyan-100"
                    >
                      ✅ Créer le projet
                    </button>
                  </div>
                </div>
              )}

              <div className="flex justify-between pt-2">
                <button
                  onClick={() => setStep(2)}
                  className="px-6 py-3 rounded-2xl bg-slate-100 text-slate-600 text-xs font-black uppercase tracking-widest"
                >
                  ← Retour
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-slate-100 bg-white">
          <div className="flex items-center justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
            <span>NETINFO Nabeul — SMA</span>
            <span>Wizard Projet 3 étapes</span>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
