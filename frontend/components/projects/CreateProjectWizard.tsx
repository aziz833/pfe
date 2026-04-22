"use client"

import React, { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  X, ChevronRight, ChevronLeft, Users, FileText, 
  Sparkles, Loader2, CheckCircle2, Download, Eye,
  Calendar, DollarSign, Briefcase, Code2, ArrowRight,
  AlertTriangle, Clock, Zap, Check, User
} from "lucide-react"
import axios from "axios"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/lib/store"
import { useAppData, type Tache, type Projet, NETINFO_DOMAINS } from "@/context/AppDataContext"

// ─── Types ───────────────────────────────────────────────────────────────────
interface TeamMember {
  id: string
  name: string
  role: string
  skills: string[]
  avatar: string
  color: string
}

interface ProjectForm {
  nom: string
  description: string
  objectifs: string
  fonctionnalites: string
  utilisateurs_cibles: string
  contraintes: string
  domaine: string
  budget: number
  date_debut: string
  deadline: string
  membres: string[]
}

interface AnalysisResult {
  requirements_fonctionnels: string[]
  requirements_non_fonctionnels: string[]
  utilisateurs: string[]
  complexite: string
  duree_estimee: string
  technologies: {
    frontend: string
    backend: string
    ia: string
    database: string
    devops: string
  }
  sprints: any[]
  tasks: number
  risks: number
  resume?: {
    total_sprints: number
    total_taches: number
    duree_totale_semaines: number
  }
  total_taches?: number

  risque?: any
  innovation?: any
}

// ─── Mock Data ─────────────────────────────────────────────────────────────────
const mockTeamMembers: TeamMember[] = [
  { id: "1", name: "Mohamed Amine", role: "Backend Dev", skills: ["Python", "FastAPI", "PostgreSQL"], avatar: "MA", color: "bg-emerald-500" },
  { id: "2", name: "Yosr", role: "Frontend Dev", skills: ["React", "TypeScript", "Tailwind"], avatar: "YO", color: "bg-orange-500" },
  { id: "3", name: "Hiba", role: "Frontend Dev", skills: ["React", "Node.js", "MongoDB"], avatar: "HI", color: "bg-red-500" },
  { id: "4", name: "Tassnime", role: "IA Dev", skills: ["LangChain", "Python", "n8n"], avatar: "TA", color: "bg-purple-500" },
]

const domaines = [
  "Gestion de projets IT",
  "E-commerce",
  "Santé",
  "Éducation",
  "Finance",
  "Ressources Humaines",
  "Autre"
]

const priorityMap: Record<string, string> = {
  "haute": "HIGH",
  "normale": "MEDIUM",
  "faible": "LOW",
  "high": "HIGH",
  "medium": "MEDIUM",
  "low": "LOW"
}

const mockAnalysisResult: AnalysisResult = {
  requirements_fonctionnels: [
    "Authentification sécurisée avec gestion des rôles",
    "Tableau de bord avec statistiques en temps réel",
    "Gestion complète des projets et des tâches",
    "Système de notifications automatiques",
    "Génération de rapports PDF",
    "Messagerie interne entre les membres"
  ],
  requirements_non_fonctionnels: [
    "Performance: temps de réponse < 2 secondes",
    "Sécurité: authentification JWT",
    "Disponibilité: 99.9% uptime",
    "Responsive: compatible mobile et desktop"
  ],
  utilisateurs: ["Chef de Projet", "Développeur", "Client"],
  complexite: "Élevée",
  duree_estimee: "17 semaines",
  technologies: {
    frontend: "React + Tailwind CSS",
    backend: "FastAPI + Python",
    ia: "LangChain + Groq",
    database: "MongoDB",
    devops: "Docker + n8n"
  },
  sprints: [],
  tasks: 236,
  risks: 3
}

// ─── Step Indicator Component ─────────────────────────────────────────────────
function StepIndicator({ currentStep }: { currentStep: number }) {
  const steps = [
    { num: 1, label: "Informations du projet", icon: FileText },
    { num: 2, label: "Équipe & Paramètres", icon: Users },
    { num: 3, label: "Analyse IA & Cahier des charges", icon: Sparkles }
  ]
  
  return (
    <div className="flex items-center justify-center gap-2 mb-8">
      {steps.map((step, index) => {
        const Icon = step.icon
        const isActive = currentStep === step.num
        const isCompleted = currentStep > step.num
        
        return (
          <div key={step.num} className="flex items-center">
            <div className={`flex flex-col items-center ${isActive ? "opacity-100" : "opacity-60"}`}>
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-2 transition-all ${
                isActive ? "bg-teal-500 text-white shadow-lg shadow-teal-500/30" :
                isCompleted ? "bg-emerald-500 text-white" :
                "bg-slate-200 text-slate-500"
              }`}>
                {isCompleted ? <Check size={22} /> : <Icon size={22} />}
              </div>
              <span className={`text-xs font-bold ${isActive ? "text-teal-700" : "text-slate-500"}`}>
                {step.label}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div className={`w-16 h-1 mx-3 rounded-full ${
                isCompleted ? "bg-emerald-400" : "bg-slate-200"
              }`} />
            )}
          </div>
        )
      })}
    </div>
  )
}

// ─── Main Component ─────────────────────────────────────────────────────────
interface CreateProjectWizardProps {
  onClose: () => void
  onSuccess: () => void
}

const generateCahierDesCharges = (project: any) => {
  const date = new Date().toLocaleDateString('fr-FR')
  
  const reqByDomain: any = {
    'Intelligence Artificielle': [
      'Système multi-agents avec orchestration automatique',
      'Intégration LLM (Groq/OpenAI) pour traitement langage naturel',
      'API REST FastAPI pour exposition des agents',
      'Dashboard temps réel des résultats IA',
      'Gestion des erreurs et fallback automatique',
      'Logging et monitoring des agents',
      'Authentification JWT sécurisée',
      'Export des résultats en PDF'
    ],
    'Développement Web': [
      'Interface responsive multi-device (mobile/tablet/desktop)',
      'Authentification sécurisée avec gestion des rôles',
      'Dashboard administrateur complet',
      'API REST documentée (Swagger/OpenAPI)',
      'Optimisation SEO et performances (Lighthouse > 90)',
      'Système de notifications en temps réel',
      'Gestion des médias et fichiers',
      'Intégration paiement en ligne (si e-commerce)'
    ],
    'Animation 2D/3D': [
      'Pipeline de production 3D optimisé',
      'Gestion des assets et bibliothèque de ressources',
      'Système de versioning des fichiers de projet',
      'Collaboration temps réel entre artistes',
      'Export multi-format (MP4, WebM, GIF, PNG sequence)',
      'Prévisualisation temps réel des rendus',
      'Intégration IA pour génération de textures',
      'Gestion des licences et droits d\'auteur'
    ],
    'Design & Infographie': [
      'Bibliothèque de templates et ressources graphiques',
      'Outils de collaboration en temps réel',
      'Système de gestion de versions des créations',
      'Export multi-format (PDF, PNG, SVG, JPEG)',
      'Intégration Adobe Creative Suite',
      'Gestion des droits et licences',
      'Portfolio en ligne pour présentation',
      'Système de validation et approbation client'
    ],
    'Jeux Vidéo': [
      'Moteur de jeu intégré (Unity/Unreal compatible)',
      'Système de gestion des assets de jeu',
      'Pipeline CI/CD pour builds automatiques',
      'Système de versioning Git-LFS pour gros fichiers',
      'Dashboard de métriques et analytics joueurs',
      'Système de mise à jour en ligne (OTA)',
      'Gestion des achievements et leaderboards',
      'Support multi-plateforme (PC, Console, Mobile)'
    ]
  }
  
  const reqs = reqByDomain[project.domaine] || reqByDomain['Développement Web']
  const reqsNonFonc = [
    'Performance: temps de réponse < 2 secondes',
    'Sécurité: chiffrement SSL/TLS + authentification JWT',
    'Disponibilité: 99.9% uptime garanti',
    'Scalabilité: architecture microservices extensible',
    'Maintenabilité: code documenté et testé (coverage > 80%)',
    'Compatibilité: navigateurs modernes + mobile responsive'
  ]
  
  const dureeWeeks = project.deadline && project.date_debut ? Math.ceil(
    (new Date(project.deadline).getTime() - new Date(project.date_debut).getTime()) / (7 * 24 * 60 * 60 * 1000)
  ) : 0
  const nbSprints = Math.max(4, Math.ceil(dureeWeeks / 2))
  const nbMembers = project.membres?.length || 0
  
  return {
    titre: `Cahier des Charges — ${project.nom}`,
    date_generation: date,
    projet: project.nom,
    domaine: project.domaine,
    version: '1.0',
    auteur: 'Samia Chelbi — NETINFO Nabeul',
    
    resume_executif: `Le projet "${project.nom}" vise à développer ${project.description || 'les spécifications définies'}. Ce cahier des charges définit les spécifications techniques et fonctionnelles pour une livraison en ${dureeWeeks} semaines avec une équipe de ${nbMembers} développeurs.`,
    
    requirements_fonctionnels: reqs,
    requirements_non_fonctionnels: reqsNonFonc,
    
    architecture: {
      frontend: (project.domaine?.includes('Web') || project.domaine?.includes('IA')) ? 'React + Next.js + Tailwind CSS' : 'Interface adaptée au domaine',
      backend: 'FastAPI (Python) + MongoDB',
      ia: project.domaine === 'Intelligence Artificielle' ? 'LangChain + Groq LLaMA 3.3' : 'Non applicable',
      devops: 'Docker + GitHub Actions + Vercel/Railway'
    },
    
    planning: {
      duree_semaines: dureeWeeks,
      nb_sprints: nbSprints,
      nb_membres: nbMembers,
      date_debut: project.date_debut,
      date_fin: project.deadline,
      methodo: 'Scrum (sprints de 2 semaines)'
    },
    
    budget: {
      total: project.budget,
      repartition: {
        developpement: Math.round(project.budget * 0.60),
        design: Math.round(project.budget * 0.15),
        tests: Math.round(project.budget * 0.10),
        deploiement: Math.round(project.budget * 0.10),
        documentation: Math.round(project.budget * 0.05)
      }
    },
    
    risques_initiaux: [
      {risque:'Retard de livraison', probabilite:'Moyenne', impact:'Élevé', mitigation:'Suivi hebdomadaire + alertes automatiques'},
      {risque:'Dépassement budget', probabilite:'Faible', impact:'Élevé', mitigation:'Suivi budget mensuel'},
      {risque:'Manque de ressources', probabilite:'Faible', impact:'Moyen', mitigation:'Équipe dédiée identifiée'}
    ],
    
    criteres_acceptation: [
      'Tous les requirements fonctionnels implémentés et testés',
      'Performance validée (temps réponse < 2s)',
      'Tests unitaires avec coverage > 80%',
      'Documentation technique complète',
      'Recette client validée et signée'
    ]
  }
}

export default function CreateProjectWizard({ onClose, onSuccess }: CreateProjectWizardProps) {
  const router = useRouter();
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const { appData, addProjet, addTache, addNotification, setAppData } = useAppData();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingSteps, setLoadingSteps] = useState<string[]>([]);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showToast, setShowToast] = useState(false);
  const [pdfAutoGenerated, setPdfAutoGenerated] = useState(false);
  
  const [form, setForm] = useState<ProjectForm>({
    nom: "",
    description: "",
    objectifs: "",
    fonctionnalites: "",
    utilisateurs_cibles: "",
    contraintes: "",
    domaine: "",
    budget: 0,
    date_debut: "",
    deadline: "",
    membres: []
  })

  const composeProjectDescription = () => {
    const parts: string[] = []
    if (form.description.trim()) parts.push(`Contexte / Description:\n${form.description.trim()}`)
    if (form.objectifs.trim()) parts.push(`Objectifs:\n${form.objectifs.trim()}`)
    if (form.fonctionnalites.trim()) parts.push(`Fonctionnalités attendues:\n${form.fonctionnalites.trim()}`)
    if (form.utilisateurs_cibles.trim()) parts.push(`Utilisateurs cibles:\n${form.utilisateurs_cibles.trim()}`)
    if (form.contraintes.trim()) parts.push(`Contraintes / Exigences:\n${form.contraintes.trim()}`)
    return parts.join("\n\n")
  }

  const [dbMembers, setDbMembers] = useState<TeamMember[]>([])

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const res = await axios.get("http://localhost:8000/api/members/", {
          headers: { Authorization: `Bearer ${token}` }
        })
        const users = res.data.map((u: any) => ({
          id: u.id,
          name: u.full_name,
          role: u.role,
          skills: u.skills || [],
          avatar: (u.full_name || "U").charAt(0).toUpperCase(),
          color: "bg-teal-500"
        }))
        setDbMembers(users)
      } catch (e) {
        console.error("Failed to fetch real members", e)
        setDbMembers(mockTeamMembers)
      }
    }
    fetchMembers()
  }, [])

  // Validate Step 1
  const validateStep1 = () => {
    const newErrors: Record<string, string> = {}
    if (!form.nom.trim()) newErrors.nom = "Le nom du projet est requis"
    if (!form.objectifs.trim()) newErrors.objectifs = "Les objectifs sont requis"
    if (!form.fonctionnalites.trim()) newErrors.fonctionnalites = "Les fonctionnalités sont requises"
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

  const autoGenerateTasks = (project: Projet) => {
    const taskTemplates: any = {
      'Intelligence Artificielle': [
        {nom:'Analyse des requirements IA', assignRole:'Backend', priorite:'urgent', jours:3},
        {nom:'Configuration environnement LangChain', assignRole:'IA', priorite:'urgent', jours:2},
        {nom:'Développement Agent principal', assignRole:'Backend', priorite:'haute', jours:5},
        {nom:'Interface utilisateur Dashboard', assignRole:'Frontend', priorite:'normale', jours:4},
        {nom:'Tests et débogage agents', assignRole:'IA', priorite:'normale', jours:3},
        {nom:'Documentation technique', assignRole:'Full Stack', priorite:'basse', jours:2}
      ],
      'Développement Web': [
        {nom:'Maquettes UI/UX (Figma)', assignRole:'Frontend', priorite:'urgent', jours:3},
        {nom:'Mise en place architecture backend', assignRole:'Backend', priorite:'urgent', jours:2},
        {nom:'Développement pages principales', assignRole:'Frontend', priorite:'haute', jours:5},
        {nom:'Développement API REST', assignRole:'Backend', priorite:'haute', jours:4},
        {nom:'Intégration frontend-backend', assignRole:'Full Stack', priorite:'normale', jours:3},
        {nom:'Tests et optimisation', assignRole:'Full Stack', priorite:'normale', jours:2}
      ]
    }
    
    const templates = taskTemplates[project.domaine] || taskTemplates['Développement Web']
    const projectMembers = appData.membres.filter(m => project.membres.includes(m.id))
    
    templates.forEach((template: any, index: number) => {
      const matchingMember = projectMembers.find(m => 
        m.specialite.toLowerCase().includes(template.assignRole.toLowerCase())
      ) || projectMembers[index % projectMembers.length]
      
      const deadline = new Date(project.dateDebut)
      deadline.setDate(deadline.getDate() + (index + 1) * 7)
      
      addTache({
        id: `t${Date.now()}_${index}`,
        nom: template.nom,
        description: `Tâche générée automatiquement pour le projet ${project.nom}`,
        projet_id: project.id,
        sprint_id: null,
        assignee_id: matchingMember?.id || project.membres[0],
        priorite: template.priorite,
        statut: 'todo',
        estimation_jours: template.jours,
        deadline: deadline.toISOString().split('T')[0],
        sous_taches: [],
        commentaires: [],
        livrable: null,
        date_creation: new Date().toISOString()
      })
    })
  }

    // Run AI Analysis
    const runAnalysis = async () => {
      setLoading(true)
      setLoadingSteps([])
      setPdfAutoGenerated(false)
      
      const steps = [
        "📋 Analyse des besoins...",
        "🔧 Génération des requirements...",
        "📅 Création du planning Scrum...",
        "⚠️ Analyse des risques initiaux...",
        "📄 Rédaction du cahier des charges...",
        "✅ Terminé !"
      ]
      
      for (let i = 0; i < steps.length; i++) {
        setLoadingSteps(prev => [...prev, steps[i]])
        await new Promise(resolve => setTimeout(resolve, i === steps.length - 1 ? 1000 : 1500))
      }
      
      try {
        const composedDescription = composeProjectDescription()
        const deadlineDays = form.deadline
          ? Math.ceil((new Date(form.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
          : 14

        const planningReq = axios.post("http://localhost:8007/planning", {
          description: composedDescription,
          requirements: {},
          nb_devs: Math.max(1, form.membres.length),
          competences: [],
          date_debut: form.date_debut,
          budget: form.budget.toString(),
          projet_id: undefined
        })

        const innovationReq = axios.post("http://localhost:8005/innovation", {
          domaine: form.domaine || "Autre",
          description: composedDescription,
          technologies_actuelles: []
        })

        const selectedMembersForRisk = (dbMembers.length ? dbMembers : mockTeamMembers)
          .filter(m => form.membres.includes(m.id))

        const riskReq = axios.post("http://localhost:8003/risque", {
          nom: form.nom || "Projet",
          progression: 0,
          deadline_jours: deadlineDays,
          scrum_master_nom: user?.full_name || "Chef de Projet",
          scrum_master_email: user?.email || "",
          membres: selectedMembersForRisk.map(m => ({
            nom: m.name,
            email: "",
            taches_actives: 0,
            derniere_activite_jours: 0,
            taches_en_retard: 0,
          }))
        })

        const [planningRes, innovationRes, riskRes] = await Promise.allSettled([
          planningReq,
          innovationReq,
          riskReq
        ])

        const planningResult = planningRes.status === "fulfilled" ? planningRes.value.data?.result : null
        const innovationResult = innovationRes.status === "fulfilled" ? innovationRes.value.data?.result : null
        const riskResult = riskRes.status === "fulfilled" ? riskRes.value.data?.result : null

        const merged: AnalysisResult = (planningResult || mockAnalysisResult) as AnalysisResult
        merged.innovation = innovationResult
        merged.risque = riskResult

        setResult(merged)
      } catch (error) {
        console.error("Agent Planning fallback to mock", error)
        setResult(mockAnalysisResult)
      }
      
      setLoading(false)
    }

  // Generate PDF
  const generatePDF = async () => {
    if (!result) return
    if (typeof window === "undefined") return

    const composedDescription = composeProjectDescription()
    
    // Dynamically import jsPDF only in browser
    const { jsPDF } = await import("jspdf/dist/jspdf.es.min")
    const doc = new jsPDF()
    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    
    // Header on each page
    const addHeader = () => {
      doc.setFillColor(0, 188, 212)
      doc.rect(0, 0, pageWidth, 40, "F")
      doc.setTextColor(255, 255, 255)
      doc.setFontSize(10)
      doc.text("NETINFO", 20, 15)
      doc.setFontSize(8)
      doc.text("Système de Management Multi-Agent", 20, 25)
    }
    
    // Footer on each page
    const addFooter = (pageNum: number) => {
      doc.setTextColor(150, 150, 150)
      doc.setFontSize(8)
      doc.text(`NETINFO SMA — ${form.nom} — ${new Date().toLocaleDateString()}`, 20, pageHeight - 20)
      doc.text(`Page ${pageNum}`, pageWidth - 30, pageHeight - 20)
    }
    
    // Page 1 - Cover
    addHeader()
    doc.setTextColor(0, 188, 212)
    doc.setFontSize(32)
    doc.text("CAHIER DES CHARGES", pageWidth / 2, 80, { align: "center" })
    
    doc.setTextColor(60, 60, 60)
    doc.setFontSize(24)
    doc.text(form.nom.toUpperCase(), pageWidth / 2, 110, { align: "center" })
    
    doc.setFontSize(12)
    doc.setTextColor(100, 100, 100)
    doc.text(`Date: ${new Date().toLocaleDateString()} | Version: 1.0`, pageWidth / 2, 130, { align: "center" })
    
    doc.setFontSize(11)
    doc.setTextColor(80, 80, 80)
    doc.text("Équipe projet:", pageWidth / 2, 160, { align: "center" })
    const selectedMembers = mockTeamMembers.filter(m => form.membres.includes(m.id))
    selectedMembers.forEach((m, i) => {
      doc.text(`• ${m.name} — ${m.role}`, pageWidth / 2, 170 + (i * 8), { align: "center" })
    })
    
    doc.setFontSize(10)
    doc.setTextColor(0, 188, 212)
    doc.text("Généré par Agent IA SMA — NETINFO 2026", pageWidth / 2, pageHeight - 50, { align: "center" })
    addFooter(1)
    
    // Page 2 - Description
    doc.addPage()
    addHeader()
    doc.setTextColor(0, 188, 212)
    doc.setFontSize(18)
    doc.text("1. Description du Projet", 20, 60)
    
    doc.setTextColor(60, 60, 60)
    doc.setFontSize(11)
    const descLines = doc.splitTextToSize(composedDescription || form.description, pageWidth - 40)
    doc.text(descLines, 20, 80)
    
    doc.setTextColor(0, 188, 212)
    doc.setFontSize(14)
    doc.text("Objectifs Business:", 20, 140)
    doc.setTextColor(80, 80, 80)
    doc.setFontSize(11)
    doc.text("• Modernisation de l'infrastructure", 25, 155)
    doc.text("• Optimisation des processus", 25, 165)
    doc.text("• Amélioration de la productivité", 25, 175)
    addFooter(2)
    
    // Page 3 - Requirements
    doc.addPage()
    addHeader()
    doc.setTextColor(0, 188, 212)
    doc.setFontSize(18)
    doc.text("2. Exigences Fonctionnelles", 20, 60)
    
    doc.setTextColor(80, 80, 80)
    doc.setFontSize(11)
    if (result?.requirements_fonctionnels) {
      result.requirements_fonctionnels.forEach((req, i) => {
        doc.text(`${i + 1}. ${req}`, 20, 80 + (i * 12))
      })
    }
    
    doc.setTextColor(0, 188, 212)
    doc.setFontSize(16)
    doc.text("Exigences Non-Fonctionnelles:", 20, 180)
    doc.setTextColor(100, 100, 100)
    doc.setFontSize(10)
    if (result?.requirements_non_fonctionnels) {
      result.requirements_non_fonctionnels.forEach((req, i) => {
        doc.text(`• ${req}`, 25, 195 + (i * 10))
      })
    }
    addFooter(3)
    
    // Page 4 - Planning
    doc.addPage()
    addHeader()
    doc.setTextColor(0, 188, 212)
    doc.setFontSize(18)
    doc.text("3. Planning & Organisation", 20, 60)
    
    doc.setTextColor(60, 60, 60)
    doc.setFontSize(12)
    doc.text(`Durée estimée: ${result?.duree_estimee || (result as any)?.resume?.duree_totale_semaines + " semaines" || "N/A"}`, 20, 85)
    doc.text(`Nombre de sprints: ${Array.isArray(result?.sprints) ? result?.sprints?.length : result?.sprints || result?.resume?.total_sprints || 0}`, 20, 100)
    doc.text(`Nombre de tâches: ${result?.tasks || result?.resume?.total_taches || result?.total_taches || 0}`, 20, 115)
    doc.text(`Complexité: ${result?.complexite || "Normale"}`, 20, 130)
    
    doc.setTextColor(0, 188, 212)
    doc.setFontSize(14)
    doc.text("Équipe assignée:", 20, 160)
    doc.setTextColor(80, 80, 80)
    doc.setFontSize(11)
    selectedMembers.forEach((m, i) => {
      doc.text(`• ${m.name} — ${m.role} (${m.skills.join(", ")})`, 25, 175 + (i * 10))
    })
    addFooter(4)
    
    // Page 5 - Technologies
    doc.addPage()
    addHeader()
    doc.setTextColor(0, 188, 212)
    doc.setFontSize(18)
    doc.text("4. Stack Technique", 20, 60)
    
    doc.setTextColor(60, 60, 60)
    doc.setFontSize(12)
    if (result?.technologies) {
      doc.text(`Frontend: ${result.technologies.frontend || "React"}`, 20, 85)
      doc.text(`Backend: ${result.technologies.backend || "FastAPI"}`, 20, 100)
      doc.text(`IA / Agents: ${result.technologies.ia || "LangGraph"}`, 20, 115)
      doc.text(`Database: ${result.technologies.database || "MongoDB"}`, 20, 130)
      doc.text(`DevOps: ${result.technologies.devops || "Docker"}`, 20, 145)
    } else {
      doc.text("Stack technique: Standard (React, FastAPI, PostgreSQL/MongoDB)", 20, 85)
    }
    
    doc.setTextColor(0, 188, 212)
    doc.setFontSize(14)
    doc.text("Architecture:", 20, 175)
    doc.setTextColor(100, 100, 100)
    doc.setFontSize(11)
    doc.text("Architecture microservices avec orchestration LangGraph", 25, 190)
    doc.text("Communication via API REST et WebSockets", 25, 202)
    addFooter(5)
    
    doc.save(`CDC_${form.nom.replace(/\s+/g, "_")}.pdf`)
    setPdfAutoGenerated(true)
  }

  useEffect(() => {
    if (!result) return
    if (loading) return
    if (step !== 3) return
    if (pdfAutoGenerated) return
    generatePDF()
  }, [result, loading, step, pdfAutoGenerated])

  const createProject = async () => {
    try {
      setLoading(true)
      setLoadingSteps(prev => [...prev, "🚀 Création du projet en cours..."])
      
      const projectId = `p${Date.now()}`
      const cdc = generateCahierDesCharges({...form, members: form.membres})

      const newProject: Projet = {
        id: projectId,
        nom: form.nom,
        description: form.description,
        statut: "en_cours",
        progression: 0,
        dateDebut: form.date_debut,
        deadline: form.deadline,
        budget: form.budget,
        domaine: form.domaine,
        membres: form.membres,
        sprints: [],
        jalons: [
          { id: "j1", nom: "Cahier des charges", date: new Date().toISOString(), atteint: true, livrables: [] },
          { id: "j2", nom: "MVP", date: form.deadline, atteint: false, livrables: [] }
        ],
        cahierDesCharges: generateCahierDesCharges({...form, members: form.membres}),
        risques: [],
        createdAt: new Date().toISOString()
      }

      addProjet(newProject)
      autoGenerateTasks(newProject)
      
      addNotification({
        pour: 'team_lead',
        type: 'new_project',
        titre: '🚀 Nouveau Projet Lancé',
        message: `Samia Chelbi a lancé le projet "${form.nom}". Le backlog et le cahier des charges ont été générés.`,
      })

      setLoading(false)
      setShowToast(true)
      setTimeout(() => {
        onSuccess()
        router.push(`/projects`)
      }, 1500)
    } catch (err: any) {
      console.error("Failed to create project", err)
      setLoading(false)
    }
  }

  const selectedMembers = mockTeamMembers.filter(m => form.membres.includes(m.id))

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white rounded-3xl w-full max-w-5xl max-h-[90vh] overflow-y-auto shadow-2xl"
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-slate-100 p-6 flex items-center justify-between z-10">
          <div>
            <h2 className="text-2xl font-black text-slate-900">📝 Créer un nouveau projet</h2>
            <p className="text-slate-500 text-sm">Remplissez les informations pour générer l&apos;analyse IA</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
            <X size={24} className="text-slate-400" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="px-6 pt-6">
          <StepIndicator currentStep={step} />
        </div>

        {/* Content */}
        <div className="p-6">
          <AnimatePresence mode="wait">
            {/* STEP 1 — Informations */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6 max-w-3xl mx-auto"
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
                    className={`w-full p-4 border-2 rounded-xl focus:outline-none focus:border-teal-500 transition-colors ${
                      errors.nom ? "border-red-400 bg-red-50" : "border-slate-200"
                    }`}
                  />
                  {errors.nom && <p className="text-red-500 text-sm mt-1">{errors.nom}</p>}
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    Contexte / Description (optionnel)
                  </label>
                  <textarea
                    value={form.description}
                    onChange={e => setForm({ ...form, description: e.target.value })}
                    placeholder="Ex: Contexte métier, problème actuel, objectifs globaux..."
                    rows={4}
                    className="w-full p-4 border-2 rounded-xl focus:outline-none focus:border-teal-500 transition-colors resize-none border-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    Objectifs <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={form.objectifs}
                    onChange={e => setForm({ ...form, objectifs: e.target.value })}
                    placeholder="Ex: Réduire le temps de traitement, automatiser la validation, améliorer la visibilité..."
                    rows={4}
                    className={`w-full p-4 border-2 rounded-xl focus:outline-none focus:border-teal-500 transition-colors resize-none ${
                      errors.objectifs ? "border-red-400 bg-red-50" : "border-slate-200"
                    }`}
                  />
                  {errors.objectifs && <p className="text-red-500 text-sm mt-1">{errors.objectifs}</p>}
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    Fonctionnalités attendues <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={form.fonctionnalites}
                    onChange={e => setForm({ ...form, fonctionnalites: e.target.value })}
                    placeholder="Ex: Authentification, gestion utilisateurs, gestion tâches, notifications, reporting PDF..."
                    rows={4}
                    className={`w-full p-4 border-2 rounded-xl focus:outline-none focus:border-teal-500 transition-colors resize-none ${
                      errors.fonctionnalites ? "border-red-400 bg-red-50" : "border-slate-200"
                    }`}
                  />
                  {errors.fonctionnalites && <p className="text-red-500 text-sm mt-1">{errors.fonctionnalites}</p>}
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      Utilisateurs cibles (optionnel)
                    </label>
                    <textarea
                      value={form.utilisateurs_cibles}
                      onChange={e => setForm({ ...form, utilisateurs_cibles: e.target.value })}
                      placeholder="Ex: Chef de projet, Team Lead, Développeur, Administrateur..."
                      rows={4}
                      className="w-full p-4 border-2 rounded-xl focus:outline-none focus:border-teal-500 transition-colors resize-none border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      Contraintes / Exigences (optionnel)
                    </label>
                    <textarea
                      value={form.contraintes}
                      onChange={e => setForm({ ...form, contraintes: e.target.value })}
                      placeholder="Ex: sécurité (JWT), performance, multi-langue, intégrations, deadlines..."
                      rows={4}
                      className="w-full p-4 border-2 rounded-xl focus:outline-none focus:border-teal-500 transition-colors resize-none border-slate-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    Domaine du projet
                  </label>
                  <select
                    value={form.domaine}
                    onChange={e => setForm({ ...form, domaine: e.target.value })}
                    className={`w-full p-4 border-2 rounded-xl focus:outline-none focus:border-teal-500 bg-white ${
                      errors.domaine ? "border-red-400 bg-red-50" : "border-slate-200"
                    }`}
                  >
                    <option value="">Sélectionnez un domaine</option>
                    {NETINFO_DOMAINS.map(d => (
                      <option key={d} value={d} className="text-[#0F172A]">{d}</option>
                    ))}
                  </select>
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
                        className={`w-full p-4 border-2 rounded-xl focus:outline-none focus:border-teal-500 ${
                          errors.date_debut ? "border-red-400 bg-red-50" : "border-slate-200"
                        }`}
                      />
                      <Calendar size={20} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    </div>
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
                        className={`w-full p-4 border-2 rounded-xl focus:outline-none focus:border-teal-500 ${
                          errors.deadline ? "border-red-400 bg-red-50" : "border-slate-200"
                        }`}
                      />
                      <Calendar size={20} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    </div>
                  </div>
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
                      className="w-full p-4 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-teal-500 pr-12"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">DT</span>
                  </div>
                </div>

                <button
                  onClick={handleNext}
                  className="w-full py-4 bg-teal-500 hover:bg-teal-600 text-white rounded-2xl font-black text-lg transition-all flex items-center justify-center gap-2 shadow-lg shadow-teal-500/30"
                >
                  Suivant <ChevronRight size={20} />
                </button>
              </motion.div>
            )}

            {/* STEP 2 — Équipe */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-900">Sélectionnez les membres de l&apos;équipe</h3>
                  <span className="px-4 py-2 bg-teal-100 text-teal-700 rounded-full text-sm font-bold">
                    {form.membres.length} membres sélectionnés
                  </span>
                </div>

                {errors.membres && (
                  <p className="text-red-500 text-sm bg-red-50 p-3 rounded-xl">{errors.membres}</p>
                )}

                <div className="grid md:grid-cols-2 gap-4">
                  {appData.membres.map(member => {
                    const isSelected = form.membres.includes(member.id)
                    return (
                      <motion.button
                        key={member.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => toggleMember(member.id)}
                        className={`p-5 rounded-2xl border-2 text-left transition-all ${
                          isSelected
                            ? "border-teal-500 bg-teal-50 shadow-lg shadow-teal-500/20"
                            : "border-slate-200 hover:border-teal-300 bg-white"
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-white text-lg`} style={{backgroundColor: member.couleur}}>
                            {member.initiales}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-bold text-slate-900">{member.nom}</h4>
                            <p className="text-sm text-slate-500 uppercase font-black tracking-tighter">{member.role}</p>
                            <div className="flex gap-1 mt-2 flex-wrap">
                              {member.skills.slice(0, 3).map(skill => (
                                <span key={skill} className="text-[10px] bg-white text-slate-600 px-2 py-1 rounded-md border border-slate-200 font-bold">
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${isSelected ? "bg-teal-500 border-teal-500" : "border-slate-300"}`}>
                            {isSelected && <Check size={18} className="text-white" />}
                          </div>
                        </div>
                        <div className="mt-3 flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${member.disponible ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                          <span className="text-[10px] font-bold text-slate-500 uppercase">{member.disponible ? 'Disponible' : 'Occupé'}</span>
                        </div>
                      </motion.button>
                    )
                  })}
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={handleBack}
                    className="flex-1 py-4 border-2 border-slate-300 text-slate-700 rounded-2xl font-bold hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                  >
                    <ChevronLeft size={20} /> Retour
                  </button>
                  <button
                    onClick={handleNext}
                    className="flex-1 py-4 bg-teal-500 hover:bg-teal-600 text-white rounded-2xl font-black text-lg transition-all flex items-center justify-center gap-2 shadow-lg shadow-teal-500/30"
                  >
                    Suivant <ChevronRight size={20} />
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 3 — Analyse IA */}
            {step === 3 && !loading && !result && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                {/* Summary Box */}
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                  <h3 className="text-sm font-bold text-slate-500 uppercase mb-4">Récapitulatif</h3>
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div><span className="text-slate-500">Nom:</span> <span className="font-bold text-slate-900">{form.nom}</span></div>
                    <div><span className="text-slate-500">Domaine:</span> <span className="font-bold text-slate-900">{form.domaine}</span></div>
                    <div><span className="text-slate-500">Équipe:</span> <span className="font-bold text-slate-900">{selectedMembers.map(m => m.name).join(", ")}</span></div>
                    <div><span className="text-slate-500">Budget:</span> <span className="font-bold text-slate-900">{form.budget} DT</span></div>
                    <div><span className="text-slate-500">Deadline:</span> <span className="font-bold text-slate-900">{form.deadline}</span></div>
                    <div><span className="text-slate-500">Développeurs:</span> <span className="font-bold text-slate-900">{form.membres.length}</span></div>
                  </div>
                </div>

                {/* Feature Cards */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-emerald-50 p-5 rounded-2xl border border-emerald-100">
                    <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center text-white mb-3">
                      <FileText size={24} />
                    </div>
                    <h4 className="font-bold text-slate-900">Requirements</h4>
                    <p className="text-sm text-slate-600 mt-1">Fonctionnels et non fonctionnels extraits de votre description</p>
                  </div>
                  <div className="bg-purple-50 p-5 rounded-2xl border border-purple-100">
                    <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center text-white mb-3">
                      <Calendar size={24} />
                    </div>
                    <h4 className="font-bold text-slate-900">Planning</h4>
                    <p className="text-sm text-slate-600 mt-1">Sprints et Backlog générés automatiquement</p>
                  </div>
                  <div className="bg-orange-50 p-5 rounded-2xl border border-orange-100">
                    <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center text-white mb-3">
                      <AlertTriangle size={24} />
                    </div>
                    <h4 className="font-bold text-slate-900">Risques</h4>
                    <p className="text-sm text-slate-600 mt-1">Analyse des risques potentiels avec priorités</p>
                  </div>
                  <div className="bg-blue-50 p-5 rounded-2xl border border-blue-100">
                    <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center text-white mb-3">
                      <Download size={24} />
                    </div>
                    <h4 className="font-bold text-slate-900">Cahier des charges</h4>
                    <p className="text-sm text-slate-600 mt-1">PDF complet prêt à être partagé</p>
                  </div>
                </div>

                <button
                  onClick={runAnalysis}
                  className="w-full py-5 bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-2xl font-black text-xl shadow-xl shadow-teal-500/30 hover:shadow-2xl transition-all flex items-center justify-center gap-3"
                >
                  <Sparkles size={28} />
                  🚀 Lancer l&apos;analyse IA et générer le cahier des charges
                </button>
              </motion.div>
            )}

            {/* Loading State */}
            {loading && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12"
              >
                <div className="w-20 h-20 border-4 border-teal-200 border-t-teal-500 rounded-full animate-spin mx-auto mb-6" />
                <h3 className="text-xl font-bold text-slate-900 mb-6">Analyse en cours...</h3>
                
                <div className="space-y-3 max-w-md mx-auto text-left">
                  {loadingSteps.map((stepText, index) => {
                    const isLast = index === loadingSteps.length - 1
                    const isProcessing = index === loadingSteps.length - 1 && loading
                    
                    return (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`flex items-center gap-3 p-4 rounded-xl ${
                          isLast ? "bg-teal-50 border border-teal-200" :
                          "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {isLast && loading ? (
                          <Loader2 size={20} className="animate-spin text-teal-500" />
                        ) : (
                          <CheckCircle2 size={20} className="text-emerald-500" />
                        )}
                        <span className="font-medium text-sm">{stepText}</span>
                      </motion.div>
                    )
                  })}
                </div>
              </motion.div>
            )}

            {/* Results */}
            {result && !loading && (
              <motion.div
                key="results"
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

                {/* Stats Cards */}
                <div className="grid md:grid-cols-4 gap-4">
                  <div className="bg-white p-5 rounded-2xl border-l-4 border-emerald-500 shadow-sm">
                    <p className="text-xs text-slate-500 uppercase font-bold">Requirements</p>
                    <p className="text-2xl font-black text-slate-900">{result?.requirements_fonctionnels?.length || 0}</p>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border-l-4 border-purple-500 shadow-sm">
                    <p className="text-xs text-slate-500 uppercase font-bold">Sprints</p>
                    <p className="text-2xl font-black text-slate-900">{Array.isArray(result?.sprints) ? result?.sprints.length : result?.sprints || result?.resume?.total_sprints || 0}</p>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border-l-4 border-blue-500 shadow-sm">
                    <p className="text-xs text-slate-500 uppercase font-bold">Tâches</p>
                    <p className="text-2xl font-black text-slate-900">{result?.tasks || result?.resume?.total_taches || result?.total_taches || 0}</p>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border-l-4 border-orange-500 shadow-sm">
                    <p className="text-xs text-slate-500 uppercase font-bold">Risques</p>
                    <p className="text-2xl font-black text-slate-900">{result?.risks || 0}</p>
                  </div>
                </div>

                {/* Requirements Card */}
                <div className="bg-emerald-50 rounded-2xl overflow-hidden">
                  <div className="bg-emerald-500 text-white p-4 flex items-center gap-3">
                    <CheckCircle2 size={20} />
                    <h4 className="font-bold">Requirements Fonctionnels</h4>
                  </div>
                  <div className="p-5">
                    <ul className="space-y-2">
                      {result?.requirements_fonctionnels?.map((req: any, i: number) => (
                        <li key={i} className="flex items-start gap-2 text-sm">
                          <Check size={16} className="text-emerald-500 mt-0.5 shrink-0" />
                          <span className="text-slate-700">{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Technologies Card */}
                <div className="bg-blue-50 rounded-2xl overflow-hidden">
                  <div className="bg-blue-500 text-white p-4 flex items-center gap-3">
                    <Code2 size={20} />
                    <h4 className="font-bold">Stack Technique</h4>
                  </div>
                  <div className="p-5 grid md:grid-cols-2 gap-3">
                    {Object.entries((result as any)?.technologies || {}).map(([key, value]) => (
                      <div key={key} className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg">
                        <span className="text-xs font-bold text-slate-500 uppercase">{key}:</span>
                        <span className="text-sm font-medium text-slate-800">{String(value)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Planning Card */}
                <div className="bg-purple-50 rounded-2xl overflow-hidden">
                  <div className="bg-purple-500 text-white p-4 flex items-center gap-3">
                    <Clock size={20} />
                    <h4 className="font-bold">Planning Estimé</h4>
                  </div>
                  <div className="p-5 flex items-center justify-around">
                    <div className="text-center">
                      <p className="text-3xl font-black text-slate-900">{result?.duree_estimee || (result as any)?.resume?.duree_totale_semaines + " sem" || "TBD"}</p>
                      <p className="text-sm text-slate-500">Durée totale</p>
                    </div>
                    <div className="h-12 w-px bg-slate-300" />
                    <div className="text-center">
                      <p className="text-3xl font-black text-purple-600">{Array.isArray(result?.sprints) ? result?.sprints.length : result?.sprints || result?.resume?.total_sprints || 0}</p>
                      <p className="text-sm text-slate-500">Sprints</p>
                    </div>
                    <div className="h-12 w-px bg-slate-300" />
                    <div className="text-center">
                      <p className="text-3xl font-black text-blue-600">{result?.tasks || result?.resume?.total_taches || result?.total_taches || 0}</p>
                      <p className="text-sm text-slate-500">Story Points</p>
                    </div>
                  </div>
                </div>

                {/* PDF Download Section */}
                <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-200 text-center">
                  <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center text-white mx-auto mb-3">
                    <CheckCircle2 size={24} />
                  </div>
                  <h4 className="font-bold text-emerald-800 mb-1">✅ Cahier des charges généré avec succès !</h4>
                  <p className="text-sm text-emerald-600 mb-4">5 pages • PDF • Prêt à télécharger</p>
                  
                  <div className="flex gap-3 justify-center">
                    <button
                      onClick={generatePDF}
                      className="px-8 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/30"
                    >
                      <Download size={18} />
                      ⬇️ Télécharger le PDF
                    </button>
                    <button className="px-8 py-3 border-2 border-emerald-300 text-emerald-700 rounded-xl font-bold hover:bg-emerald-100 transition-all flex items-center gap-2">
                      <Eye size={18} />
                      👁 Aperçu
                    </button>
                  </div>
                </div>

                {/* Create Project Button */}
                <button
                  onClick={createProject}
                  className="w-full py-5 bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-2xl font-black text-xl shadow-xl shadow-teal-500/30 hover:shadow-2xl transition-all flex items-center justify-center gap-3"
                >
                  <CheckCircle2 size={28} />
                  ✅ Créer le projet
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 z-50"
          >
            <CheckCircle2 size={24} className="text-emerald-400" />
            <span className="font-bold">✅ Projet &quot;{form.nom}&quot; créé avec succès !</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
