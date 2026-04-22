"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'

export const NETINFO_DOMAINS = [
  'Design & Infographie',
  'Jeux Vidéo', 
  'Animation 2D/3D',
  'Architecture 3D',
  'Développement Web',
  'VR / AR',
  'Intelligence Artificielle',
  'Gestion de Projets IT'
]

const INITIAL_DATA = {
  projets: [
    {
      id: 'p1',
      nom: 'Système Multi-Agent SMA',
      description: 'Système intelligent de gestion de projets IT avec agents IA multi-spécialisés',
      domaine: 'Intelligence Artificielle',
      statut: 'en_cours',
      progression: 65,
      dateDebut: '2026-01-05',
      deadline: '2026-06-15',
      budget: 45000,
      membres: ['m1', 'm2', 'm3', 'm4', 'm5'],
      sprints: [
        {id:'s1', numero:1, nom:'Sprint 1 — Foundation', debut:'2026-01-05', fin:'2026-01-19', progression:100, statut:'termine'},
        {id:'s2', numero:2, nom:'Sprint 2 — Gestion Projets', debut:'2026-01-20', fin:'2026-02-03', progression:100, statut:'termine'},
        {id:'s3', numero:5, nom:'Sprint 5 — Agents IA', debut:'2026-03-02', fin:'2026-04-23', progression:60, statut:'en_cours'}
      ],
      jalons: [
        {id:'j1', nom:'MVP v1.0', date:'2026-02-16', atteint:true, livrables:['Auth','Dashboard','Gestion Projets']},
        {id:'j2', nom:'Agents IA complets', date:'2026-04-23', atteint:false, livrables:['4 Agents IA','n8n Workflow']},
        {id:'j3', nom:'Livraison finale', date:'2026-06-15', atteint:false, livrables:['Application complète','Documentation']}
      ],
      cahierDesCharges: null,
      risques: [],
      createdAt: '2026-01-01'
    },
    {
      id: 'p2',
      nom: 'E-commerce Bio',
      description: 'Site e-commerce pour produits biologiques tunisiens avec paiement en ligne',
      domaine: 'Développement Web',
      statut: 'planning',
      progression: 10,
      dateDebut: '2026-04-01',
      deadline: '2026-07-02',
      budget: 25000,
      membres: ['m2', 'm3'],
      sprints: [],
      jalons: [],
      cahierDesCharges: null,
      risques: [],
      createdAt: '2026-04-01'
    },
    {
      id: 'p3',
      nom: 'App Mobile Santé',
      description: 'Application mobile de suivi médical et consultation à distance',
      domaine: 'Développement Web',
      statut: 'termine',
      progression: 100,
      dateDebut: '2025-10-01',
      deadline: '2026-03-01',
      budget: 35000,
      membres: ['m1', 'm4'],
      sprints: [],
      jalons: [
        {id:'j4', nom:'Livraison finale', date:'2026-03-01', atteint:true, livrables:['App complète']}
      ],
      cahierDesCharges: null,
      risques: [],
      createdAt: '2025-10-01'
    }
  ],

  membres: [
    {id:'m1', nom:'Aziz Benrejeb', prenom:'Aziz', initiales:'AZ',
     couleur:'#06B6D4', role:'team_lead', grade:'Senior',
     email:'aziz@netinfo.tn', password:'TeamLead123',
     skills:['React','FastAPI','Python','Docker','LangChain'],
     specialite:'Full Stack', actif: true, disponible:true,
     taches_actives:2, derniere_activite:'2026-04-20'},
    {id:'m2', nom:'Mohamed Amine', prenom:'Mohamed', initiales:'MA',
     couleur:'#10B981', role:'developpeur', grade:'Mid',
     email:'amine@netinfo.tn', password:'Dev123',
     skills:['FastAPI','Python','MongoDB','LangChain'],
     specialite:'Backend', actif: true, disponible:true,
     taches_actives:3, derniere_activite:'2026-04-20'},
    {id:'m3', nom:'Yosr', prenom:'Yosr', initiales:'YO',
     couleur:'#F59E0B', role:'developpeur', grade:'Mid',
     email:'yosr@netinfo.tn', password:'Dev123',
     skills:['React','Tailwind','TypeScript','Next.js'],
     specialite:'Frontend', actif: true, disponible:true,
     taches_actives:2, derniere_activite:'2026-04-20'},
    {id:'m4', nom:'Hiba', prenom:'Hiba', initiales:'HI',
     couleur:'#EF4444', role:'developpeur', grade:'Junior',
     email:'hiba@netinfo.tn', password:'Dev123',
     skills:['React','CSS','Git','Figma'],
     specialite:'Frontend', actif: true, disponible:true,
     taches_actives:4, derniere_activite:'2026-04-17'},
    {id:'m5', nom:'Tassnime', prenom:'Tassnime', initiales:'TA',
     couleur:'#8B5CF6', role:'developpeur', grade:'Junior',
     email:'tassnime@netinfo.tn', password:'Dev123',
     skills:['Python','LangChain','Docker','MongoDB'],
     specialite:'IA', actif: true, disponible:false,
     taches_actives:1, derniere_activite:'2026-04-16'}
  ],

  taches: [
    {id:'t1', nom:'Implémenter Agent Analyse', 
     description:'Développer agent IA analyse requirements avec LangChain + Groq',
     projet_id:'p1', sprint_id:'s3', assignee_id:'m2',
     priorite:'urgent', statut:'in_progress',
     estimation_jours:5, deadline:'2026-04-21',
     sous_taches:[
       {id:'st1', nom:'Créer prompts LangChain', fait:true},
       {id:'st2', nom:'Intégrer Groq API', fait:true},
       {id:'st3', nom:'Tester avec données réelles', fait:false},
       {id:'st4', nom:'Documenter API', fait:false}
     ],
     commentaires:[{auteur:'Aziz', texte:'Bien avancé, finir les tests SVP', date:'2026-04-18'}],
     livrable:null, date_creation:'2026-03-10'},
    {id:'t2', nom:'Créer composants React Dashboard',
     description:'Développer composants visuels StatCard, ProjectCard, KanbanBoard',
     projet_id:'p1', sprint_id:'s3', assignee_id:'m3',
     priorite:'normal', statut:'todo',
     estimation_jours:4, deadline:'2026-04-23',
     sous_taches:[
       {id:'st5', nom:'StatCard component', fait:false},
       {id:'st6', nom:'ProjectCard component', fait:false},
       {id:'st7', nom:'KanbanBoard component', fait:false}
     ],
     commentaires:[], livrable:null, date_creation:'2026-03-10'},
    {id:'t3', nom:'Intégrer LangChain avec n8n',
     description:'Connecter agents IA avec workflows n8n via webhooks HTTP',
     projet_id:'p1', sprint_id:'s3', assignee_id:'m1',
     priorite:'urgent', statut:'review',
     estimation_jours:3, deadline:'2026-04-20',
     sous_taches:[
       {id:'st8', nom:'Configurer webhooks n8n', fait:true},
       {id:'st9', nom:'Tester pipeline complet', fait:true},
       {id:'st10', nom:'Documentation n8n', fait:false}
     ],
     commentaires:[{auteur:'Aziz', texte:'Finir la documentation SVP', date:'2026-04-18'}],
     livrable:{
       description:'Intégration LangChain-n8n terminée. Pipeline complet testé avec 5 agents.',
       code:'async def analyze_task_progress(task: dict, history: list):\n    prompt = f"Analyze progress for task: {task[\'title\']}"\n    response = await groq_model.generate_content(prompt)\n    return response',
       langage:'Python', temps_passe:12,
       date_soumission:'2026-04-19T10:30:00',
       statut:'en_attente'
     },
     date_creation:'2026-03-10'},
    {id:'t4', nom:'Tests unitaires module Login',
     description:'Écrire tests unitaires complets pour authentification JWT',
     projet_id:'p1', sprint_id:'s3', assignee_id:'m4',
     priorite:'normal', statut:'done',
     estimation_jours:2, deadline:'2026-04-15',
     sous_taches:[
       {id:'st11', nom:'Tests login valide', fait:true},
       {id:'st12', nom:'Tests login invalide', fait:true},
       {id:'st13', nom:'Tests JWT token', fait:true}
     ],
     commentaires:[],
     livrable:{
       description:'Tests unitaires complets avec 95% coverage. Tous les cas testés.',
       code:'def test_login_valid():\n    response = client.post("/login", json={"email":"test@test.com","password":"Test123"})\n    assert response.status_code == 200\n    assert "token" in response.json()',
       langage:'Python', temps_passe:8,
       date_soumission:'2026-04-14T14:00:00',
       statut:'valide'
     },
     date_creation:'2026-03-10'},
    {id:'t5', nom:'Configurer Docker Compose',
     description:'Créer configuration Docker pour backend, frontend, MongoDB et n8n',
     projet_id:'p1', sprint_id:'s3', assignee_id:'m5',
     priorite:'low', statut:'todo',
     estimation_jours:2, deadline:'2026-04-25',
     sous_taches:[
       {id:'st14', nom:'Dockerfile backend', fait:false},
       {id:'st15', nom:'Dockerfile frontend', fait:false},
       {id:'st16', nom:'docker-compose.yml', fait:false}
     ],
     commentaires:[], livrable:null, date_creation:'2026-03-10'}
  ],

  notifications: [
    {id:'n1', pour:'manager1', type:'livrable_soumis',
     titre:'📦 Nouveau livrable soumis',
     message:'Aziz Benrejeb a soumis le livrable pour "Intégrer LangChain avec n8n"',
     date:'2026-04-19T10:30:00', lu:false},
    {id:'n2', pour:'manager1', type:'risque_detecte',
     titre:'⚠️ Risque critique détecté',
     message:'Agent Risque: Tassnime inactive depuis 4 jours sur "Configurer Docker"',
     date:'2026-04-19T08:00:00', lu:false},
    {id:'n3', pour:'m5', type:'inactivite',
     titre:'⚠️ Rappel de tâche',
     message:'Votre tâche "Configurer Docker Compose" n\'a pas été mise à jour depuis 4 jours',
     date:'2026-04-19T09:00:00', lu:false}
  ],
  
  meetings: [],
  messages: [
    {id:'msg1', de:'m1', a:'manager1',
     contenu:'Bonjour Samia, l\'intégration LangChain avec n8n est terminée !',
     date:'2026-04-20T09:00:00', lu:true},
    {id:'msg2', de:'manager1', a:'m1',
     contenu:'Excellent travail Aziz ! L\'équipe avance bien. Et Tassnime sur Docker ?',
     date:'2026-04-20T09:15:00', lu:true},
    {id:'msg3', de:'m1', a:'manager1',
     contenu:'Tassnime est bloquée depuis 3 jours. Je vais organiser une réunion avec elle.',
     date:'2026-04-20T09:30:00', lu:false},
    {id:'msg4', de:'m1', a:'m2',
     contenu:'Mohamed, peux-tu finaliser les tests de l\'Agent Analyse aujourd\'hui ?',
     date:'2026-04-20T10:00:00', lu:true},
    {id:'msg5', de:'m2', a:'m1',
     contenu:'Oui Aziz, je termine ça dans 2 heures, pas de souci !',
     date:'2026-04-20T10:30:00', lu:true},
    {id:'msg6', de:'m1', a:'m5',
     contenu:'Tassnime, tu as des difficultés avec la configuration Docker Compose ?',
     date:'2026-04-20T11:00:00', lu:true},
    {id:'msg7', de:'m5', a:'m1',
     contenu:'Oui Aziz, les volumes MongoDB ne se montent pas correctement. Je bloque.',
     date:'2026-04-20T11:15:00', lu:false},
    {id:'msg8', de:'m3', a:'m1',
     contenu:'Aziz, j\'ai soumis mon livrable pour les composants React Dashboard. Merci de vérifier !',
     date:'2026-04-20T12:00:00', lu:false},
    {id:'msg9', de:'m4', a:'m1',
     contenu:'Bonjour Aziz, j\'ai terminé les tests unitaires. Tout est validé à 95% de coverage.',
     date:'2026-04-20T13:00:00', lu:true}
  ]
}

export interface Membre {
  id: string;
  nom: string;
  prenom: string;
  initiales: string;
  couleur: string;
  role: string;
  grade: string;
  email: string;
  skills: string[];
  specialite: string;
  actif: boolean;
  disponible: boolean;
  taches_actives: number;
  derniere_activite: string;
}

export interface Jalon {
  id: string;
  nom: string;
  date: string;
  atteint: boolean;
  livrables: string[];
}

export interface Sprint {
  id: string;
  numero: number;
  nom: string;
  debut: string;
  fin: string;
  progression: number;
  statut: string;
}

export interface Projet {
  id: string;
  nom: string;
  description: string;
  statut: string;
  progression: number;
  dateDebut: string;
  deadline: string;
  budget: number;
  domaine: string;
  membres: string[];
  sprints: Sprint[];
  jalons: Jalon[];
  cahierDesCharges: any;
  risques: any[];
  createdAt: string;
}

export interface Tache {
  id: string;
  nom: string;
  description: string;
  projet_id: string;
  sprint_id: string | null;
  assignee_id: string;
  priorite: string;
  statut: string;
  estimation_jours: number;
  deadline: string;
  sous_taches: { id: string; nom: string; fait: boolean }[];
  commentaires: { auteur: string; texte: string; date: string }[];
  livrable: any;
  date_creation: string;
}

export interface Notification {
  id: string;
  type: string;
  titre: string;
  message: string;
  date: string;
  lu: boolean;
  pour?: string;
}

interface AppData {
  membres: Membre[];
  projets: Projet[];
  taches: Tache[];
  notifications: Notification[];
  meetings: any[];
  messages: any[];
}

interface AppDataContextType {
  appData: AppData;
  setAppData: React.Dispatch<React.SetStateAction<AppData>>;
  addProjet: (projet: Projet) => void;
  updateProjet: (id: string, updates: Partial<Projet>) => void;
  deleteProjet: (id: string) => void;
  removeProjet: (id: string) => void;
  addMembre: (membre: Membre) => void;
  updateMembre: (id: string, updates: Partial<Membre>) => void;
  deleteMembre: (id: string) => void;
  removeMembre: (id: string) => void;
  addTache: (tache: Tache) => void;
  updateTache: (id: string, updates: Partial<Tache>) => void;
  updateSousTache: (taskId: string, subtaskId: string, updates: any) => void;
  addNotification: (notif: Partial<Notification>) => void;
  markNotificationRead: (id: string) => void;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsRead: (userId: string) => void;
  addMeeting: (meeting: any) => void;
  addMessage: (msg: any) => void;
  markMessageRead: (msgId: string) => void;
}

const AppDataContext = createContext<AppDataContextType | undefined>(undefined);

export const AppDataProvider = ({ children }: { children: ReactNode }) => {
  const [appData, setAppData] = useState<AppData>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('sma_app_data')
      if (saved) {
        try { return JSON.parse(saved) }
        catch { return INITIAL_DATA }
      }
    }
    return INITIAL_DATA
  })

  useEffect(() => {
    localStorage.setItem('sma_app_data', JSON.stringify(appData))
  }, [appData])

  const addProjet = (projet: Projet) => {
    setAppData(prev => ({...prev, projets: [...prev.projets, projet]}))
  }
  
  const updateProjet = (id: string, updates: Partial<Projet>) => {
    setAppData(prev => ({
      ...prev,
      projets: prev.projets.map(p => p.id === id ? {...p, ...updates} : p)
    }))
  }
  
  const deleteProjet = (id: string) => {
    setAppData(prev => ({...prev, projets: prev.projets.filter(p => p.id !== id)}))
  }

  const removeProjet = (id: string) => {
    setAppData(prev => ({...prev, projets: prev.projets.filter(p => p.id !== id)}))
  }
  
  const addMembre = (membre: Membre) => {
    setAppData(prev => ({...prev, membres: [...prev.membres, membre]}))
  }
  
  const updateMembre = (id: string, updates: Partial<Membre>) => {
    setAppData(prev => ({
      ...prev,
      membres: prev.membres.map(m => m.id === id ? {...m, ...updates} : m)
    }))
  }
  
  const deleteMembre = (id: string) => {
    setAppData(prev => ({...prev, membres: prev.membres.filter(m => m.id !== id)}))
  }

  const removeMembre = (id: string) => {
    setAppData(prev => ({...prev, membres: prev.membres.filter(m => m.id !== id)}))
  }
  
  const addTache = (tache: Tache) => {
    setAppData(prev => ({...prev, taches: [...prev.taches, tache]}))
  }

  const updateTache = (id: string, updates: Partial<Tache>) => {
    setAppData(prev => ({
      ...prev,
      taches: prev.taches.map(t => t.id === id ? {...t, ...updates} : t)
    }))
  }

  const updateSousTache = (taskId: string, subtaskId: string, updates: any) => {
    setAppData((prev: any) => ({
      ...prev,
      taches: prev.taches.map((t: any) => {
        if (t.id === taskId) {
          return {
            ...t,
            sous_taches: t.sous_taches.map((st: any) => st.id === subtaskId ? { ...st, ...updates } : st)
          }
        }
        return t
      })
    }))
  }
  
  const addNotification = (notif: Partial<Notification>) => {
    setAppData(prev => ({
      ...prev,
      notifications: [{...notif, id: `n${Date.now()}`, lu: false, date: new Date().toISOString()} as Notification, ...prev.notifications]
    }))
  }
  
  const markNotificationRead = (id: string) => {
    setAppData(prev => ({
      ...prev,
      notifications: prev.notifications.map(n => n.id === id ? {...n, lu:true} : n)
    }))
  }

  const markNotificationAsRead = (id: string) => {
    setAppData(prev => ({
      ...prev,
      notifications: prev.notifications.map(n => n.id === id ? {...n, lu:true} : n)
    }))
  }
  
  const markAllNotificationsRead = (userId: string) => {
    setAppData(prev => ({
      ...prev,
      notifications: prev.notifications.map(n => 
        n.pour === userId ? {...n, lu:true} : n
      )
    }))
  }

  const addMeeting = (meeting: any) => {
    setAppData((prev: any) => ({
      ...prev,
      meetings: [...prev.meetings, meeting]
    }))
  }

  const addMessage = (msg: any) => {
    setAppData(prev => ({
      ...prev,
      messages: [...prev.messages, {
        ...msg,
        id: `msg${Date.now()}`,
        lu: false
      }]
    }))
  }

  const markMessageRead = (msgId: string) => {
    setAppData(prev => ({
      ...prev,
      messages: prev.messages.map(m => m.id === msgId ? {...m, lu:true} : m)
    }))
  }

  return (
    <AppDataContext.Provider value={{
      appData, setAppData,
      addProjet, updateProjet, deleteProjet, removeProjet,
      addMembre, updateMembre, deleteMembre, removeMembre,
      addTache, updateTache, updateSousTache,
      addNotification, markNotificationRead, markNotificationAsRead, markAllNotificationsRead,
      addMeeting, addMessage, markMessageRead
    }}>
      {children}
    </AppDataContext.Provider>
  )
}

export const useAppData = () => {
  const context = useContext(AppDataContext);
  if (context === undefined) {
    throw new Error('useAppData must be used within an AppDataProvider');
  }
  return context;
}
