"use client"

import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Plus, Users, FileText, Sparkles, Check, ArrowLeft, ArrowRight, Download, AlertTriangle, Briefcase } from "lucide-react"

interface NewProjectModalSimpleProps {
  isOpen: boolean
  onClose: () => void
}

const teamMembers = [
  { id: '1', nom: 'Mohamed Amine', initiales: 'MA', couleur: '#10B981', role: 'Backend Dev', skills: ['FastAPI', 'Python'] },
  { id: '2', nom: 'Yosr', initiales: 'YO', couleur: '#F59E0B', role: 'Frontend Dev', skills: ['React', 'Tailwind'] },
  { id: '3', nom: 'Hiba', initiales: 'HI', couleur: '#EF4444', role: 'Frontend Dev', skills: ['React', 'CSS'] },
  { id: '4', nom: 'Tassnime', initiales: 'TA', couleur: '#8B5CF6', role: 'IA Dev', skills: ['LangChain', 'Python'] }
]

const analysisSteps = [
  'Agent Analyse — Extraction des requirements',
  'Agent Planning — Génération du planning',
  'Agent Risque — Détection des risques',
  'Génération du cahier des charges PDF'
]

const mockResults = {
  requirements: [
    'Authentification sécurisée avec gestion des rôles',
    'Tableau de bord avec statistiques en temps réel',
    'Gestion complète des projets et des tâches',
    'Système de notifications automatiques',
    'Génération de rapports PDF',
    'Messagerie interne entre les membres'
  ],
  technologies: {
    frontend: 'React + Tailwind CSS',
    backend: 'FastAPI + Python',
    ia: 'LangChain + Groq',
    database: 'MongoDB',
    devops: 'Docker + n8n'
  },
  complexite: 'Élevée',
  duree: '17 semaines',
  sprints: 8,
  risques: 3
}

export default function NewProjectModalSimple({ isOpen, onClose }: NewProjectModalSimpleProps) {
  const [step, setStep] = useState(1)
  const [projectData, setProjectData] = useState({
    nom: '',
    description: '',
    domaine: 'Gestion de projets IT',
    budget: '',
    dateDebut: '',
    deadline: '',
    membres: [] as string[]
  })
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisStep, setAnalysisStep] = useState(0)
  const [analysisResults, setAnalysisResults] = useState<typeof mockResults | null>(null)

  const resetModal = () => {
    setStep(1)
    setProjectData({
      nom: '',
      description: '',
      domaine: 'Gestion de projets IT',
      budget: '',
      dateDebut: '',
      deadline: '',
      membres: []
    })
    setAnalysisResults(null)
    setIsAnalyzing(false)
    setAnalysisStep(0)
  }

  const handleClose = () => {
    resetModal()
    onClose()
  }

  const toggleMember = (nom: string) => {
    setProjectData(prev => ({
      ...prev,
      membres: prev.membres.includes(nom)
        ? prev.membres.filter(m => m !== nom)
        : [...prev.membres, nom]
    }))
  }

  const startAnalysis = async () => {
    setIsAnalyzing(true)
    setAnalysisStep(0)
    
    for (let i = 0; i < analysisSteps.length; i++) {
      setAnalysisStep(i + 1)
      await new Promise(r => setTimeout(r, 1500))
    }
    
    setAnalysisResults(mockResults)
    setIsAnalyzing(false)
  }

  const generatePDF = async () => {
    try {
      if (typeof window === "undefined") return
      const { jsPDF } = await import("jspdf/dist/jspdf.es.min")
      const doc = new jsPDF()
      
      // Cover page
      doc.setFontSize(22)
      doc.setFont('helvetica', 'bold')
      doc.text('CAHIER DES CHARGES', 105, 40, { align: 'center' })
      doc.setFontSize(16)
      doc.text(projectData.nom || 'Projet', 105, 55, { align: 'center' })
      doc.setFontSize(10)
      doc.setFont('helvetica', 'normal')
      doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, 105, 65, { align: 'center' })
      doc.text('NETINFO SMA — NetInfo Nabeul — 2026', 105, 272, { align: 'center' })
      
      // Description page
      doc.addPage()
      doc.setFontSize(14)
      doc.setFont('helvetica', 'bold')
      doc.text('1. Description du projet', 20, 30)
      doc.setFontSize(10)
      doc.setFont('helvetica', 'normal')
      const descLines = doc.splitTextToSize(projectData.description || 'Non défini', 170)
      doc.text(descLines, 20, 45)
      
      // Requirements page
      doc.addPage()
      doc.setFontSize(14)
      doc.setFont('helvetica', 'bold')
      doc.text('2. Requirements fonctionnels', 20, 30)
      doc.setFontSize(10)
      doc.setFont('helvetica', 'normal')
      if (analysisResults) {
        analysisResults.requirements.forEach((req, i) => {
          doc.text(`${i + 1}. ${req}`, 20, 45 + (i * 12))
        })
      }
      
      // Technologies page
      doc.addPage()
      doc.setFontSize(14)
      doc.setFont('helvetica', 'bold')
      doc.text('3. Stack technique', 20, 30)
      doc.setFontSize(10)
      doc.setFont('helvetica', 'normal')
      if (analysisResults) {
        Object.entries(analysisResults.technologies).forEach(([k, v], i) => {
          doc.text(`${k.charAt(0).toUpperCase() + k.slice(1)}: ${v}`, 20, 45 + (i * 12))
        })
      }
      
      doc.save(`cahier-des-charges-${projectData.nom || 'projet'}.pdf`)
    } catch (e) {
      console.log('PDF error:', e)
    }
  }

  const createProject = () => {
    alert(`✅ Projet "${projectData.nom}" créé avec succès !`)
    handleClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="glass-card border-white/10 backdrop-blur-2xl rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex gap-2">
              {[1, 2, 3].map(s => (
                <div
                  key={s}
                  className={`h-1.5 w-16 rounded-full ${s <= step ? 'bg-[#00FFD1]/100' : 'bg-white/20'}`}
                />
              ))}
            </div>
            <button onClick={handleClose} className="text-white/20 hover:text-white/60">
              <X size={24} />
            </button>
          </div>

          {/* Step 1 - Project Info */}
          {step === 1 && (
            <div>
              <h2 className="text-xl font-bold text-white mb-1 font-orbitron tracking-widest">📝 Informations du projet</h2>
              <p className="text-white/40 text-sm mb-6">Étape 1 sur 3 — Décrivez votre projet</p>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-white/80 mb-1">Nom du projet *</label>
                  <input
                    type="text"
                    value={projectData.nom}
                    onChange={e => setProjectData({ ...projectData, nom: e.target.value })}
                    placeholder="Ex: Système de gestion RH"
                    className={`w-full px-4 py-2.5 rounded-lg border border-white/10 bg-white/5 text-white ${projectData.nom ? 'border-[#00FFD1]' : 'border-white/10'} focus:outline-none focus:border-[#00FFD1]`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-white/80 mb-1">Description détaillée *</label>
                  <textarea
                    value={projectData.description}
                    onChange={e => setProjectData({ ...projectData, description: e.target.value })}
                    placeholder="Décrivez votre projet..."
                    rows={4}
                    className={`w-full px-4 py-2.5 rounded-lg border border-white/10 bg-white/5 text-white ${projectData.description ? 'border-[#00FFD1]' : 'border-white/10'} focus:outline-none focus:border-[#00FFD1] resize-none`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-white/80 mb-1">Domaine</label>
                    <select
                      value={projectData.domaine}
                      onChange={e => setProjectData({ ...projectData, domaine: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-lg border border-white/10 focus:outline-none focus:border-[#00FFD1] glass-card border-white/10 backdrop-blur-2xl"
                    >
                      <option>Gestion de projets IT</option>
                      <option>E-commerce</option>
                      <option>Santé</option>
                      <option>Éducation</option>
                      <option>Finance</option>
                      <option>Ressources Humaines</option>
                      <option>Autre</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-white/80 mb-1">Budget (DT)</label>
                    <input
                      type="number"
                      value={projectData.budget}
                      onChange={e => setProjectData({ ...projectData, budget: e.target.value })}
                      placeholder="Ex: 45000"
                      className="w-full px-4 py-2.5 rounded-lg border border-white/10 focus:outline-none focus:border-[#00FFD1]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-white/80 mb-1">Date de début *</label>
                    <input
                      type="date"
                      value={projectData.dateDebut}
                      onChange={e => setProjectData({ ...projectData, dateDebut: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-lg border border-white/10 focus:outline-none focus:border-[#00FFD1]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-white/80 mb-1">Deadline *</label>
                    <input
                      type="date"
                      value={projectData.deadline}
                      onChange={e => setProjectData({ ...projectData, deadline: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-lg border border-white/10 focus:outline-none focus:border-[#00FFD1]"
                    />
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  if (!projectData.nom || !projectData.description) {
                    alert('Veuillez remplir les champs obligatoires')
                    return
                  }
                  setStep(2)
                }}
                className="w-full mt-6 py-3 bg-[#00FFD1]/100 hover:bg-[#00FFD1]/90 text-black text-white rounded-xl font-orbitron tracking-widest font-semibold transition-colors flex items-center justify-center gap-2"
              >
                Suivant <ArrowRight size={18} />
              </button>
            </div>
          )}

          {/* Step 2 - Team */}
          {step === 2 && (
            <div>
              <h2 className="text-xl font-bold text-white mb-1 font-orbitron tracking-widest">👥 Équipe du projet</h2>
              <p className="text-white/40 text-sm mb-6">Étape 2 sur 3 — Sélectionnez les membres</p>

              <div className="grid grid-cols-2 gap-3 mb-4">
                {teamMembers.map(member => {
                  const isSelected = projectData.membres.includes(member.nom)
                  return (
                    <div
                      key={member.nom}
                      onClick={() => toggleMember(member.nom)}
                      className={`p-4 rounded-xl cursor-pointer border-2 transition-all ${
                        isSelected ? 'border-[#00FFD1] bg-[#00FFD1]/10' : 'border-white/5 hover:border-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                          style={{ backgroundColor: member.couleur }}
                        >
                          {member.initiales}
                        </div>
                        <div>
                          <div className="font-semibold text-sm">{member.nom}</div>
                          <div className="text-xs text-white/40">{member.role}</div>
                        </div>
                        {isSelected && <Check size={18} className="ml-auto text-[#00FFD1]" />}
                      </div>
                      <div className="flex gap-1 flex-wrap">
                        {member.skills.map(skill => (
                          <span key={skill} className="text-xs bg-white/10 text-white/60 px-2 py-0.5 rounded">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="bg-[#00FFD1]/10 border border-[#00FFD1]/30 rounded-lg p-3 mb-4">
                <span className="text-[#00FFD1] font-semibold text-sm">
                  ✓ {projectData.membres.length} membre(s) sélectionné(s)
                </span>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 py-3 border-2 border-white/10 text-white/80 rounded-xl font-orbitron tracking-widest font-semibold hover:bg-white/5 transition-colors flex items-center justify-center gap-2"
                >
                  <ArrowLeft size={18} /> Retour
                </button>
                <button
                  onClick={() => setStep(3)}
                  className="flex-[2] py-3 bg-[#00FFD1]/100 hover:bg-[#00FFD1]/90 text-black text-white rounded-xl font-orbitron tracking-widest font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  Suivant <ArrowRight size={18} />
                </button>
              </div>
            </div>
          )}

          {/* Step 3 - Analysis */}
          {step === 3 && (
            <div>
              <h2 className="text-xl font-bold text-white mb-1 font-orbitron tracking-widest">🤖 Analyse IA & Cahier des charges</h2>
              <p className="text-white/40 text-sm mb-4">Étape 3 sur 3 — Génération automatique</p>

              {/* Summary */}
              <div className="bg-white/5 rounded-xl font-orbitron tracking-widest p-4 mb-4 text-sm">
                <p><strong>Projet:</strong> {projectData.nom}</p>
                <p><strong>Domaine:</strong> {projectData.domaine}</p>
                <p><strong>Équipe:</strong> {projectData.membres.join(', ') || 'Non définie'}</p>
                {projectData.budget && <p><strong>Budget:</strong> {projectData.budget} DT</p>}
                {projectData.deadline && <p><strong>Deadline:</strong> {projectData.deadline}</p>}
              </div>

              {/* What will be generated */}
              {!isAnalyzing && !analysisResults && (
                <>
                  <div className="grid grid-cols-2 gap-3 mb-6">
                    {[
                      { icon: <FileText size={18} />, text: 'Requirements fonctionnels' },
                      { icon: <Briefcase size={18} />, text: 'Planning et Sprints' },
                      { icon: <AlertTriangle size={18} />, text: 'Analyse des risques' },
                      { icon: <Download size={18} />, text: 'Cahier des charges PDF' }
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-2 p-3 bg-[#00FFD1]/10 rounded-lg border border-[#00FFD1]/20">
                        <span className="text-[#00FFD1]">{item.icon}</span>
                        <span className="text-sm text-[#00FFD1] font-medium">{item.text}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={startAnalysis}
                    className="w-full py-4 bg-[#00FFD1] shadow-[0_0_30px_rgba(0,255,209,0.3)] hover:from-teal-600 hover:to-teal-700 text-white rounded-xl font-orbitron tracking-widest font-bold text-lg transition-all flex items-center justify-center gap-2"
                  >
                    <Sparkles size={20} /> Lancer l'analyse IA
                  </button>

                  <button
                    onClick={() => setStep(2)}
                    className="w-full mt-3 py-3 border-2 border-white/10 text-white/80 rounded-xl font-orbitron tracking-widest font-semibold hover:bg-white/5 transition-colors"
                  >
                    ← Retour
                  </button>
                </>
              )}

              {/* Loading */}
              {isAnalyzing && (
                <div className="space-y-3 py-4">
                  {analysisSteps.map((stepText, i) => (
                    <div
                      key={i}
                      className={`flex items-center gap-3 p-3 rounded-lg border ${
                        i < analysisStep
                          ? 'bg-[#00FFD1]/10 border-[#00FFD1]/30'
                          : i === analysisStep - 1
                          ? 'bg-blue-50 border-blue-200'
                          : 'bg-white/5 border-white/10'
                      }`}
                    >
                      <span className="text-lg">
                        {i < analysisStep ? '✅' : i === analysisStep - 1 ? '⏳' : '⚪'}
                      </span>
                      <span className="text-sm text-white/80">{stepText}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Results */}
              {analysisResults && (
                <div>
                  <div className="bg-[#00FFD1] shadow-[0_0_30px_rgba(0,255,209,0.3)] rounded-xl font-orbitron tracking-widest p-4 mb-4 text-white text-center">
                    <div className="text-3xl mb-1">✅</div>
                    <div className="font-bold">Analyse terminée avec succès !</div>
                    <div className="text-sm opacity-90">
                      {analysisResults.sprints} sprints • {analysisResults.duree} • {analysisResults.risques} risques
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="font-semibold text-sm text-white/80 mb-2">
                      📋 Requirements extraits ({analysisResults.requirements.length}):
                    </div>
                    <div className="space-y-1 max-h-40 overflow-y-auto">
                      {analysisResults.requirements.map((req, i) => (
                        <div key={i} className="flex gap-2 text-sm py-1 border-b border-white/5">
                          <span className="text-[#00FFD1] font-bold">{i + 1}.</span>
                          <span className="text-white/80">{req}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={generatePDF}
                    className="w-full py-3 bg-[#00FFD1] text-black hover:bg-emerald-600 text-white rounded-xl font-orbitron tracking-widest font-semibold mb-3 transition-colors flex items-center justify-center gap-2"
                  >
                    <Download size={18} /> Télécharger le cahier des charges PDF
                  </button>

                  <button
                    onClick={createProject}
                    className="w-full py-3.5 bg-[#00FFD1]/100 hover:bg-[#00FFD1]/90 text-black text-white rounded-xl font-orbitron tracking-widest font-bold transition-colors"
                  >
                    ✅ Créer le projet
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}
