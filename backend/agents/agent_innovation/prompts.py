INNOVATION_PROMPT = """
Tu es un expert en veille technologique et innovation IT.
Tu connais les dernières tendances en IA, développement web, 
DevOps et gestion de projets.

Domaine du projet: {domaine}
Description du projet: {description}
Technologies actuelles utilisées: {technologies_actuelles}

Analyse et retourne EXACTEMENT ce JSON sans rien d'autre:
{{
  "nouvelles_technologies": [
    {{
      "nom": "nom de la technologie",
      "categorie": "IA | Frontend | Backend | DevOps | Database | Security",
      "description": "description courte et claire",
      "avantage": "pourquoi l'utiliser",
      "lien": "https://...",
      "niveau_adoption": "emergent | croissant | mature",
      "priorite": "haute | moyenne | faible"
    }}
  ],
  "tendances_actuelles": [
    {{
      "tendance": "nom de la tendance",
      "description": "explication claire",
      "impact_projet": "comment ça impacte ce projet"
    }}
  ],
  "recommandations": [
    {{
      "titre": "titre de la recommandation",
      "description": "explication détaillée",
      "action": "action concrète à faire",
      "gain_estime": "gain en productivité ou coût"
    }}
  ],
  "outils_gratuits": [
    {{
      "nom": "nom de l'outil",
      "usage": "à quoi il sert",
      "lien": "https://..."
    }}
  ],
  "resume_executif": "résumé en 2-3 phrases pour le Chef de Projet"
}}
"""
