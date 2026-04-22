"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  X, ChevronRight, ChevronLeft, Users, FileText, 
  Sparkles, Loader2, CheckCircle2, Download, Eye,
  Calendar, DollarSign, Briefcase, Code2
} from "lucide-react"

// ─── Types ───────────────────────────────────────────────────────────────────
interface TeamMember {
  id: string
  name: string
  role: string
  skills: string[]
  avatar: string
}

interface ProjectForm {
  nom: string
  description: string
  domaine: string
  budget: number
  date_debut: string
  deadline: string
  membres: string[]
}

interface AnalysisResult {
  requirements: string[]
  sprints: number
  tasks: number
  risks: number
  pdfGenerated: boolean
}

// ─── Mock Data ─────────────────────────────────────────────────────────────────
const mockTeamMembers: TeamMember[] = [
  { id: "1", name: "Mohamed Amine", role: "Lead Developer", skills: ["React", "Node.js", "Python"], avatar: "MA" },
  { id: "2", name: "Yosr", role: "Frontend Dev", skills: ["React", "TypeScript", "Tailwind"], avatar: "YO" },
  { id: "3", name: "Hiba", role: "Backend Dev", skills: ["Python", "FastAPI", "PostgreSQL"], avatar: "HI" },
  { id: "4", name: "Tassnime", role: "DevOps", skills: ["Docker", "AWS", "CI/CD"], avatar: "TA" },
]

const domaines = [
  "Gestion de projets IT",
  "E-commerce",
  "Santé",
  "Éducation",
  "Finance",
  "RH",
  "Autre"
]

// ─── Components ──────────────────────────────────────────────────────────────

function StepIndicator({ currentStep }: { currentStep: number }) {
  const steps = [
    { num: 1, label: "Informations" },
    { num: 2, label: "Équipe" },
    { num: 3, label: "Analyse IA" }
  ]
  
  return (
    <div className="flex items-center justify-center gap-4 mb-8">
      {steps.map((step, index) => (
        <div key={step.num} className="flex items-center gap-4">
          <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${
            currentStep === step.num ? "bg-teal-100 text-teal-700" :
            currentStep > step.num ? "bg-emerald-100 text-emerald-700" :
            "bg-slate-100 text-slate-500"
          }`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold ${
              currentStep === step.num ? "bg-teal-500 text-white" :
              currentStep > step.num ? "bg-emerald-500 text-white" :
              "bg-slate-300 text-white"
            }`}>
              {currentStep > step.num ? <CheckCircle2 size={14} /> : step.num}
            </span>
            <span className="font-bold text-sm">{step.label}</span>
          </div>
          {index < steps.length - 1 && (
            <ChevronRight size={20} className="text-slate-300" />
          )}
        </div>
      ))}
    </div>
  )
}

function FeatureCard({ icon: Icon, title, description }: { icon: any, title: string, description: string }) {
  return (
    <div className="flex items-start gap-3 p-4 bg-teal-50 rounded-xl">
      <div className="p-2 bg-teal-500 rounded-lg text-white">
        <Icon size={18} />
      </div>
      <div>
        <h4 className="font-bold text-slate-900 text-sm">{title}</h4>
        <p className="text-xs text-slate-600 mt-1">{description}</p>
      </div>
    </div>
  )
}

// ─── Main Component ─────────────────────────────────────────────────────────

interface NewProjectModalProps {
  isOpen: boolean
  onClose: () => void
  onProjectCreated: (project: any) => void
}

export default function NewProjectModal({ isOpen, onClose, onProjectCreated }: NewProjectModalProps) {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [loadingStep, setLoadingStep] = useState(0)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  
  const [form, setForm] = useState<ProjectForm>({
    nom: "",
    description: "",
    domaine: "",
    budget: 0,
    date_debut: "",
    deadline: "",
    membres: []
  })

  const validateStep1 = () => {
    const newErrors: Record<string, string> = {}
    if (!form.nom.trim()) newErrors.nom = "Le nom du projet est requis"
    if (!form.description.trim()) newErrors.description = "La description est requise"
    if (!form.domaine) newErrors.domaine = "Le domaine est requis"
    if (!form.date_debut) newErrors.date_debut = "La date de début est requise"
    if (!form.deadline) newErrors.deadline = "La deadline est requise"
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (step === 1 && !validateStep1()) return
    if (step === 2 && form.membres.length === 0) {
      setErrors({ membres: "Sélectionnez au moins un membre" })
      return
    }
    setErrors({})
    setStep(step + 1)
  }

  const handleBack = () => {
    setStep(step - 1)
    setErrors({})
  }

  const toggleMember = (memberId: string) => {
    setForm(prev => ({
      ...prev,
      membres: prev.membres.includes(memberId)
        ? prev.membres.filter(id => id !== memberId)
        : [...prev.membres, memberId]
    }))
    setErrors({})
  }

  const runAnalysis = async () => {
    setLoading(true)
    
    // Simulate multi-step analysis
    for (let i = 1; i <= 5; i++) {
      setLoadingStep(i)
      await new Promise(resolve => setTimeout(resolve, 1500))
    }
    
    // Mock results
    setResult({
      requirements: [
        "Authentification JWT avec rôles",
        "Dashboard temps réel avec WebSockets",
        "CRUD projets avec validation",
        "Gestion des équipes et permissions",
        "Intégration IA pour analyse automatique",
        "Export PDF des rapports",
        "Notifications email",
        "API REST documentée"
      ],
      sprints: 4,
      tasks: 24,
      risks: 3,
      pdfGenerated: true
    })
    
    setLoading(false)
  }

  const createProject = () => {
    const newProject = {
      id: Date.now().toString(),
      ...form,
      membres: form.membres.map(id => mockTeamMembers.find(m => m.id === id)).filter(Boolean),
      statut: "planification",
      progression: 0,
      date_fin: form.deadline,
      analysis: result
    }
    onProjectCreated(newProject)
    onClose()
    // Reset state
    setStep(1)
    setForm({
      nom: "",
      description: "",
      domaine: "",
      budget: 0,
      date_debut: "",
      deadline: "",
      membres: []
    })
    setResult(null)
  }

  const downloadPDF = () => {
    // Simulate PDF download
    const element = document.createElement("a")
    element.href = "data:text/plain;charset=utf-8," + encodeURIComponent(
      `CAHIER DES CHARGES\n\nProjet: ${form.nom}\nDate: ${new Date().toLocaleDateString()}\n\n` +
      `DESCRIPTION:\n${form.description}\n\n` +
      `EXIGENCES:\n${result?.requirements.map(r => `- ${r}`).join("\n")}\n\n` +
      `PLANNING:\n- ${result?.sprints} sprints\n- ${result?.tasks} tâches\n\n` +
      `RISQUES:\n${result?.risks} risques identifiés\n\n` +
      `ÉQUIPE:\n${form.membres.length} développeurs\n\n` +
      `BUDGET: ${form.budget} DT\n\n---\nGénéré par NETINFO IA`
    )
    element.download = `CDC_${form.nom.replace(/\s+/g, "_")}.txt`
    element.click()
  }

  const loadingMessages = [
    "📝 Agent Analyse — Extraction des requirements...",
    "📋 Agent Planning — Génération du planning...",
    "⚠️ Agent Risque — Détection des risques...",
    "📄 Génération du cahier des charges PDF...",
    "✅ Analyse terminée !"
  ]

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-slate-100 p-6 flex items-center justify-between z-10">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-teal-100 rounded-2xl">
                <Briefcase size={24} className="text-teal-600" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-slate-900">📝 Nouveau Projet</h2>
                <p className="text-slate-500 text-sm">Créez un projet avec l'analyse IA automatique</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
            >
              <X size={24} className="text-slate-400" />
            </button>
          </div>

          {/* Step Indicator */}
          <div className="px-6 pt-6">
            <StepIndicator currentStep={step} />
          </div>

          {/* Content */}
          <div className="p-6">
            {/* STEP 1 — Informations */}
            {step === 1 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    Nom du projet <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.nom}
                    onChange={e => setForm({ ...form, nom: e.target.value })}
                    placeholder="Ex: Système de gestion RH"
                    className={`w-full p-4 border rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${
                      errors.nom ? "border-red-500 bg-red-50" : "border-slate-200"
                    }`}
                  />
                  {errors.nom && <p className="text-red-500 text-xs mt-1">{errors.nom}</p>}
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    Description détaillée <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={form.description}
                    onChange={e => setForm({ ...form, description: e.target.value })}
                    placeholder="Décrivez votre projet en détail: objectifs, fonctionnalités souhaitées, contraintes..."
                    rows={6}
                    className={`w-full p-4 border rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 resize-none ${
                      errors.description ? "border-red-500 bg-red-50" : "border-slate-200"
                    }`}
                  />
                  {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      Domaine <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={form.domaine}
                      onChange={e => setForm({ ...form, domaine: e.target.value })}
                      className={`w-full p-4 border rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${
                        errors.domaine ? "border-red-500 bg-red-50" : "border-slate-200"
                      }`}
                    >
                      <option value="">Sélectionnez un domaine</option>
                      {domaines.map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                    {errors.domaine && <p className="text-red-500 text-xs mt-1">{errors.domaine}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      Budget (DT)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        value={form.budget || ""}
                        onChange={e => setForm({ ...form, budget: parseInt(e.target.value) || 0 })}
                        placeholder="50000"
                        className="w-full p-4 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 pr-12"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">DT</span>
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      Date de début <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="date"
                        value={form.date_debut}
                        onChange={e => setForm({ ...form, date_debut: e.target.value })}
                        className={`w-full p-4 border rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${
                          errors.date_debut ? "border-red-500 bg-red-50" : "border-slate-200"
                        }`}
                      />
                      <Calendar size={20} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    </div>
                    {errors.date_debut && <p className="text-red-500 text-xs mt-1">{errors.date_debut}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      Deadline <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="date"
                        value={form.deadline}
                        onChange={e => setForm({ ...form, deadline: e.target.value })}
                        className={`w-full p-4 border rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${
                          errors.deadline ? "border-red-500 bg-red-50" : "border-slate-200"
                        }`}
                      />
                      <Calendar size={20} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    </div>
                    {errors.deadline && <p className="text-red-500 text-xs mt-1">{errors.deadline}</p>}
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 2 — Équipe */}
            {step === 2 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div className="bg-teal-50 p-4 rounded-xl">
                  <p className="text-sm text-teal-800">
                    <span className="font-bold">{form.membres.length}</span> développeurs sélectionnés
                  </p>
                </div>

                {errors.membres && (
                  <p className="text-red-500 text-sm bg-red-50 p-3 rounded-xl">{errors.membres}</p>
                )}

                <div className="grid md:grid-cols-2 gap-4">
                  {mockTeamMembers.map(member => (
                    <motion.button
                      key={member.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => toggleMember(member.id)}
                      className={`p-4 rounded-2xl border-2 text-left transition-all ${
                        form.membres.includes(member.id)
                          ? "border-teal-500 bg-teal-50"
                          : "border-slate-200 hover:border-teal-300"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold ${
                          form.membres.includes(member.id)
                            ? "bg-teal-500 text-white"
                            : "bg-slate-200 text-slate-600"
                        }`}>
                          {member.avatar}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-slate-900">{member.name}</h4>
                          <p className="text-sm text-slate-500">{member.role}</p>
                          <div className="flex gap-1 mt-2 flex-wrap">
                            {member.skills.map(skill => (
                              <span key={skill} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                        {form.membres.includes(member.id) && (
                          <CheckCircle2 size={24} className="text-teal-500" />
                        )}
                      </div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* STEP 3 — Analyse IA */}
            {step === 3 && !loading && !result && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <div className="w-20 h-20 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Sparkles size={40} className="text-teal-600" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 mb-2">🤖 Lancer l&apos;analyse IA</h3>
                  <p className="text-slate-600">Notre Agent IA va analyser votre projet et générer automatiquement:</p>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <FeatureCard
                    icon={FileText}
                    title="Requirements"
                    description="Fonctionnels et non fonctionnels extraits de votre description"
                  />
                  <FeatureCard
                    icon={Download}
                    title="Cahier des charges"
                    description="Document PDF complet prêt à être partagé"
                  />
                  <FeatureCard
                    icon={Calendar}
                    title="Planning & Sprints"
                    description="Planification optimisée avec backlog"
                  />
                  <FeatureCard
                    icon={Code2}
                    title="Détection des risques"
                    description="Identification des obstacles potentiels"
                  />
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={runAnalysis}
                  className="w-full py-4 bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-2xl font-black text-lg shadow-lg shadow-teal-500/30 hover:shadow-xl transition-all flex items-center justify-center gap-3"
                >
                  <Sparkles size={24} />
                  🚀 Lancer l&apos;analyse et générer le cahier des charges
                </motion.button>
              </motion.div>
            )}

            {/* Loading State */}
            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12"
              >
                <div className="relative w-24 h-24 mx-auto mb-6">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="w-full h-full border-4 border-teal-200 border-t-teal-500 rounded-full"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Loader2 size={32} className="text-teal-500 animate-spin" />
                  </div>
                </div>
                
                <div className="space-y-3 max-w-md mx-auto">
                  {loadingMessages.map((msg, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: loadingStep > index ? 1 : 0.3, x: 0 }}
                      className={`flex items-center gap-3 p-3 rounded-xl ${
                        loadingStep === index + 1 ? "bg-teal-50 border border-teal-200" :
                        loadingStep > index + 1 ? "bg-emerald-50 text-emerald-700" :
                        "bg-slate-50 text-slate-400"
                      }`}
                    >
                      {loadingStep > index + 1 ? (
                        <CheckCircle2 size={18} className="text-emerald-500" />
                      ) : loadingStep === index + 1 ? (
                        <Loader2 size={18} className="animate-spin text-teal-500" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border-2 border-slate-300" />
                      )}
                      <span className="text-sm font-medium">{msg}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Results */}
            {result && !loading && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CheckCircle2 size={32} className="text-emerald-600" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900">✅ Analyse terminée !</h3>
                </div>

                <div className="grid md:grid-cols-4 gap-4">
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                    <p className="text-xs text-slate-500 uppercase font-bold">Requirements</p>
                    <p className="text-2xl font-black text-teal-600">{result.requirements.length}</p>
                  </div>
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                    <p className="text-xs text-slate-500 uppercase font-bold">Sprints</p>
                    <p className="text-2xl font-black text-blue-600">{result.sprints}</p>
                  </div>
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                    <p className="text-xs text-slate-500 uppercase font-bold">Tâches</p>
                    <p className="text-2xl font-black text-purple-600">{result.tasks}</p>
                  </div>
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                    <p className="text-xs text-slate-500 uppercase font-bold">Risques</p>
                    <p className="text-2xl font-black text-orange-600">{result.risks}</p>
                  </div>
                </div>

                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                  <h4 className="font-bold text-slate-900 mb-3">📄 Cahier des charges généré</h4>
                  <div className="flex gap-3">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={downloadPDF}
                      className="flex-1 py-3 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 transition-all flex items-center justify-center gap-2"
                    >
                      <Download size={18} />
                      ⬇️ Télécharger le PDF
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex-1 py-3 border-2 border-slate-300 text-slate-700 rounded-xl font-bold hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                    >
                      <Eye size={18} />
                      👁 Aperçu
                    </motion.button>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={createProject}
                  className="w-full py-4 bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-2xl font-black text-lg shadow-lg shadow-teal-500/30 hover:shadow-xl transition-all flex items-center justify-center gap-3"
                >
                  <CheckCircle2 size={24} />
                  ✅ Créer le projet
                </motion.button>
              </motion.div>
            )}
          </div>

          {/* Footer Navigation */}
          {step < 3 && !loading && !result && (
            <div className="sticky bottom-0 bg-white border-t border-slate-100 p-6 flex justify-between">
              <button
                onClick={handleBack}
                disabled={step === 1}
                className="flex items-center gap-2 px-6 py-3 border-2 border-slate-300 text-slate-700 rounded-xl font-bold hover:bg-slate-50 transition-all disabled:opacity-50"
              >
                <ChevronLeft size={18} />
                ← Retour
              </button>
              <button
                onClick={handleNext}
                className="flex items-center gap-2 px-6 py-3 bg-teal-500 text-white rounded-xl font-bold hover:bg-teal-600 transition-all"
              >
                Suivant →
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
