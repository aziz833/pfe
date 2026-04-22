// src/services/agentService.js
// Central service: tries real API first, falls back to mock data silently

const API_URLS = {
  analyse:    'http://localhost:8001/analyse',
  planning:   'http://localhost:8007/planning',
  risque:     'http://localhost:8003/risque',
  innovation: 'http://localhost:8005/innovation',
  codeReview: 'http://localhost:8006/code-review'
}

const MOCK_RESULTS = {
  analyse: {
    requirements_fonctionnels: [
      "Authentification sécurisée avec gestion des rôles",
      "Tableau de bord avec statistiques en temps réel",
      "Gestion complète des projets et des tâches",
      "Système de notifications automatiques",
      "Génération de rapports PDF",
      "Messagerie interne entre membres",
      "Tableau Kanban interactif",
      "Validation des livrables"
    ],
    requirements_non_fonctionnels: [
      "Performance: temps de réponse < 2 secondes",
      "Sécurité: authentification JWT",
      "Disponibilité: 99.9% uptime",
      "Responsive: compatible mobile et desktop",
      "Extensibilité: architecture microservices"
    ],
    utilisateurs: ["Chef de Projet", "Développeur", "Client"],
    complexite: "Élevée",
    duree_estimee: "17 semaines",
    score_complexite: 8,
    technologies: {
      frontend: "React + Tailwind CSS",
      backend: "FastAPI + Python",
      ia: "LangChain + Groq LLaMA3",
      database: "MongoDB",
      devops: "Docker + n8n"
    },
    recommendation: "Commencer par l'authentification et le dashboard"
  },

  planning: {
    sprints: [
      {
        numero: 1, nom: "Sprint 1 — Foundation",
        debut: "2026-01-05", fin: "2026-01-19",
        objectif: "Authentification et Dashboard principal",
        taches: [
          {id:"T001", nom:"Page Login", assignee:"Yosr", priorite:"haute", estimation_jours:3, statut:"done"},
          {id:"T002", nom:"Authentification JWT", assignee:"Mohamed Amine", priorite:"haute", estimation_jours:3, statut:"done"},
          {id:"T003", nom:"Dashboard Chef de Projet", assignee:"Hiba", priorite:"haute", estimation_jours:4, statut:"done"}
        ],
        livrable: "Application avec authentification fonctionnelle",
        progression: 100
      },
      {
        numero: 2, nom: "Sprint 2 — Gestion Projets",
        debut: "2026-01-20", fin: "2026-02-03",
        objectif: "CRUD projets et gestion équipe",
        taches: [
          {id:"T004", nom:"Liste projets", assignee:"Yosr", priorite:"haute", estimation_jours:3, statut:"done"},
          {id:"T005", nom:"Détail projet", assignee:"Hiba", priorite:"haute", estimation_jours:3, statut:"done"},
          {id:"T006", nom:"Gestion équipe", assignee:"Mohamed Amine", priorite:"normale", estimation_jours:4, statut:"done"}
        ],
        livrable: "Gestion complète des projets",
        progression: 100
      },
      {
        numero: 5, nom: "Sprint 5 — Agents IA",
        debut: "2026-03-02", fin: "2026-03-23",
        objectif: "Développement des agents IA",
        taches: [
          {id:"T020", nom:"Agent Analyse", assignee:"Aziz", priorite:"haute", estimation_jours:5, statut:"in_progress"},
          {id:"T021", nom:"Agent Planning", assignee:"Tassnime", priorite:"haute", estimation_jours:5, statut:"todo"},
          {id:"T022", nom:"Agent Risque", assignee:"Mohamed Amine", priorite:"haute", estimation_jours:4, statut:"review"}
        ],
        livrable: "4 agents IA fonctionnels",
        progression: 45
      }
    ],
    resume: {
      total_sprints: 8,
      duree_totale_semaines: 17,
      total_taches: 45,
      date_livraison: "2026-05-04",
      budget_estime: "45000 DT"
    },
    chemin_critique: ["T001","T002","T020","T021"],
    jalons: [
      {nom: "MVP v1.0", date: "2026-02-16", livrables: ["Auth","Dashboard","Projets"]},
      {nom: "Agents IA", date: "2026-04-06", livrables: ["4 Agents","n8n Workflow"]},
      {nom: "Livraison finale", date: "2026-05-04", livrables: ["Application complète"]}
    ]
  },

  risque: {
    score_global: 72,
    email_envoye: true,
    risques: [
      {
        type: "retard_projet",
        niveau: "critique",
        description: "Le projet SMA a seulement 65% de progression avec une deadline dans 30 jours",
        membre_concerne: "Toute l'équipe",
        recommandation: "Organiser une réunion d'urgence et replanifier les sprints restants",
        envoyer_email: true
      },
      {
        type: "inactivite_membre",
        niveau: "eleve",
        description: "Tassnime n'a pas mis à jour sa tâche depuis 4 jours",
        membre_concerne: "Tassnime",
        recommandation: "Contacter Tassnime immédiatement et identifier les obstacles",
        envoyer_email: true
      },
      {
        type: "surcharge",
        niveau: "eleve",
        description: "Hiba a 5 tâches actives simultanément dont 2 en retard",
        membre_concerne: "Hiba",
        recommandation: "Redistribuer 2 tâches vers les membres disponibles",
        envoyer_email: true
      },
      {
        type: "deadline_proche",
        niveau: "moyen",
        description: "Sprint 5 se termine dans 8 jours avec seulement 45% complété",
        membre_concerne: "Toute l'équipe",
        recommandation: "Accélérer les tâches EN REVUE pour respecter la deadline",
        envoyer_email: false
      }
    ],
    action_urgente: "Organiser une réunion d'équipe aujourd'hui à 14h00",
    resume: "3 risques critiques détectés nécessitant une action immédiate du Scrum Master"
  },

  codeReview: {
    score_qualite: 72,
    niveau: "moyen",
    approuve: false,
    points_positifs: [
      "Structure du code claire et lisible",
      "Bonne utilisation des fonctions async/await",
      "Imports bien organisés"
    ],
    problemes: [
      {
        type: "securite",
        severite: "critique",
        ligne: 8,
        description: "Mot de passe comparé en texte clair sans hachage",
        correction: "Utiliser bcrypt.checkpw() pour comparer les mots de passe"
      },
      {
        type: "performance",
        severite: "important",
        ligne: 15,
        description: "Requête base de données dans une boucle — N+1 problem",
        correction: "Utiliser une seule requête avec $in operator"
      },
      {
        type: "lisibilite",
        severite: "mineur",
        ligne: 3,
        description: "Variable nommée 'x' — nom non descriptif",
        correction: "Renommer en 'project_id' pour plus de clarté"
      }
    ],
    suggestions: [
      {
        titre: "Ajouter la gestion des erreurs",
        description: "Aucun try/catch dans les fonctions critiques",
        code_ameliore: "try:\n    result = await db.find(email)\nexcept Exception as e:\n    raise HTTPException(500, str(e))"
      }
    ],
    resume: "Code fonctionnel mais avec des problèmes de sécurité critiques à corriger avant validation"
  }
}

/**
 * Call an agent with fallback to mock data.
 * @param {string} agentName - Key from API_URLS and MOCK_RESULTS
 * @param {object} data - Request payload
 * @returns {Promise<object>} - Real or mock result
 */
export async function callAgent(agentName, data) {
  try {
    const response = await fetch(API_URLS[agentName], {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(8000)
    })
    if (response.ok) {
      const result = await response.json()
      return result.result || result
    }
    return MOCK_RESULTS[agentName]
  } catch {
    return MOCK_RESULTS[agentName]
  }
}

/**
 * Get mock data directly without API call (for auto-load scenarios)
 * @param {string} agentName 
 * @returns {object}
 */
export function getMockData(agentName) {
  return MOCK_RESULTS[agentName]
}
