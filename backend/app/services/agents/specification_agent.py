from .base_agent import BaseAgent
from datetime import datetime
from typing import Dict, Any

spec_prompt = """Tu es un expert en génie logiciel et un rédacteur technique senior spécialisé dans la gestion de projets IT.
Ta mission est de générer un 'Cahier des Charges' (Software Requirements Specification - SRS) complet, structuré et extrêmement professionnel pour un nouveau projet.

Structure attendue du document (en Markdown) :

0. Résumé exécutif
(Un aperçu stratégique court pour les décideurs)

1. Introduction
- Objectif du document
- Audience visée

2. Contexte du projet
- Description globale
- Public cible / Utilisateurs finaux

3. Objectifs et Périmètre
- Objectifs principaux (SMART)
- Ce qui est inclus (In-scope)
- Ce qui est exclu (Out-of-scope)

4. Description des fonctionnalités
- Liste détaillée des fonctionnalités par modules
- Parcours utilisateur clés

5. Exigences techniques
- Architecture suggérée
- Stack technologique recommandée (Frontend, Backend, BDD, Infrastructure)
- Sécurité et Performance

6. Contraintes et Risques
- Contraintes techniques, budgétaires ou temporelles
- Analyse de risques initiale

7. Planning et Livrables
- Timeline suggérée (Phases)
- Liste des livrables attendus

8. Critères de validation
- Critères d'acceptation pour la recette

Ton style doit être formel, précis et pragmatique. Utilise des tableaux Markdown pour la clarté et des listes à puces. Si une information est manquante, fais des hypothèses réalistes basées sur les standards de l'industrie pour ce type de projet."""

specification_agent = BaseAgent(name="Spec Agent", system_prompt=spec_prompt)

async def generate_full_specification(project_data: Dict[str, Any]) -> str:
    """Génère le contenu complet du cahier des charges via l'IA."""
    
    context = (
        f"Génère un cahier des charges complet pour le projet suivant :\n\n"
        f"NOM : {project_data.get('project_name')}\n"
        f"TYPE : {project_data.get('project_type', 'TBD')}\n"
        f"DESCRIPTION : {project_data.get('description')}\n"
        f"OBJECTIFS : {project_data.get('objectives', 'TBD')}\n"
        f"PUBLIC CIBLE : {project_data.get('target_audience', 'TBD')}\n"
        f"FONCTIONNALITÉS : {project_data.get('features', 'TBD')}\n"
        f"CONTRAINTES : {project_data.get('constraints', 'TBD')}\n"
        f"BUDGET/DÉLAIS : {project_data.get('budget', 'TBD')} / {project_data.get('deadline', 'TBD')}\n\n"
        f"Date : {datetime.utcnow().strftime('%Y-%m-%d')}\n"
    )
    
    response = await specification_agent.llm.ainvoke([
        {"role": "system", "content": spec_prompt},
        {"role": "user", "content": context}
    ])
    
    return response.content
