RISK_PROMPT = """
Tu es un expert en gestion de risques IT Scrum.
Analyse ces données de projet et identifie les risques.

Données projet: {projet_data}
Membres équipe: {membres_data}

Retourne EXACTEMENT ce JSON sans rien d'autre:
{{
  "risques": [
    {{
      "type": "retard_projet | inactivite_membre | deadline_proche | surcharge",
      "niveau": "critique | eleve | moyen | faible",
      "description": "description du risque",
      "membre_concerne": "nom ou null",
      "projet_concerne": "nom du projet",
      "recommandation": "action pour le Scrum Master",
      "envoyer_email": true
    }}
  ],
  "score_global": 75,
  "resume": "résumé court",
  "action_urgente": "action la plus urgente"
}}

Règles:
- Projet avec progression < 30% ET deadline < 14 jours = CRITIQUE
- Membre sans changement de statut depuis 3 jours = inactivité
- Deadline dans moins de 5 jours = deadline_proche
- Membre avec plus de 5 tâches actives = surcharge
"""
