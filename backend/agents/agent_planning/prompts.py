PLANNING_PROMPT = """
Tu es un expert Scrum Master et architecte de projets IT.
Tu génères des plannings complets et optimisés.

Description du projet: {description}
Requirements: {requirements}
Nombre de développeurs: {nb_devs}
Compétences de l'équipe: {competences}
Date de début: {date_debut}
Budget disponible: {budget}

Retourne EXACTEMENT ce JSON sans rien d'autre:
{{
  "sprints": [
    {{
      "numero": 1,
      "nom": "Sprint 1 - Foundation",
      "debut": "2026-01-05",
      "fin": "2026-01-19",
      "duree_jours": 14,
      "objectif": "objectif principal du sprint",
      "taches": [
        {{
          "id": "T001",
          "nom": "nom de la tâche",
          "description": "description courte",
          "assignee": "Développeur 1",
          "priorite": "haute | normale | faible",
          "estimation_jours": 3,
          "statut": "todo",
          "depends_on": [],
          "competence_requise": "Frontend | Backend | IA | DevOps"
        }}
      ],
      "livrable": "description du livrable",
      "risques": ["risque potentiel du sprint"]
    }}
  ],
  "backlog": [
    {{
      "id": "B001",
      "user_story": "En tant que... je veux... afin de...",
      "priorite": "haute | normale | faible",
      "story_points": 5,
      "sprint_cible": 1,
      "criteres_acceptation": [
        "critère 1",
        "critère 2"
      ]
    }}
  ],
  "equipe": [
    {{
      "nom": "Développeur 1",
      "role": "Frontend | Backend | Full Stack | IA",
      "sprints_assignes": [1, 2, 3],
      "charge_totale_jours": 42
    }}
  ],
  "chemin_critique": ["T001", "T003", "T007"],
  "jalons": [
    {{
      "nom": "MVP v1.0",
      "date": "2026-02-01",
      "livrables": ["Auth", "Dashboard"]
    }}
  ],
  "resume": {{
    "total_sprints": 6,
    "duree_totale_semaines": 12,
    "total_taches": 45,
    "date_livraison": "2026-04-01",
    "budget_estime": "45000 DT"
  }}
}}
"""
