import asyncio
import os
import json
from datetime import datetime, timedelta
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from .agent import analyser_risques

# Configuration
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "project_manager_db")
SCAN_INTERVAL_MINUTES = 15

async def get_real_project_data(db):
    """Récupère les données réelles de tous les projets actifs pour l'analyse."""
    projects = []
    
    # 1. Récupérer tous les projets non terminés
    cursor = db["projects"].find({"status": {"$ne": "COMPLETED"}})
    async for project in cursor:
        p_id = str(project["_id"])
        
        # 2. Récupérer les infos du Scrum Master (lead)
        lead_id = project.get("lead_id")
        scrum_master = {"nom": "Scrum Master", "email": ""}
        if lead_id and ObjectId.is_valid(lead_id):
            lead = await db["users"].find_one({"_id": ObjectId(lead_id)})
            if lead:
                scrum_master["nom"] = lead.get("full_name", "Scrum Master")
                scrum_master["email"] = lead.get("email", "")

        # 3. Récupérer les membres et leurs stats
        membres_data = []
        team_ids = project.get("team_members", [])
        
        if team_ids:
            for m_id in team_ids:
                if not ObjectId.is_valid(m_id): continue
                
                user = await db["users"].find_one({"_id": ObjectId(m_id)})
                if not user: continue
                
                # Stats des tâches pour ce membre dans ce projet
                tasks_cursor = db["tasks"].find({"project_id": p_id, "assigned_to": m_id})
                tasks = await tasks_cursor.to_list(length=None)
                
                active_tasks = [t for t in tasks if t.get("status") in ["TODO", "IN_PROGRESS", "IN_REVIEW"]]
                late_tasks = [t for t in tasks if t.get("status") != "DONE" and t.get("deadline") and datetime.fromisoformat(t["deadline"].replace('Z', '')) < datetime.utcnow()]
                
                # Calcul inactivité (basé sur updated_at de la dernière tâche)
                last_activity_days = 0
                if tasks:
                    last_update = max([datetime.fromisoformat(t.get("updated_at", str(datetime.utcnow())).replace('Z', '')) for t in tasks])
                    last_activity_days = (datetime.utcnow() - last_update).days

                membres_data.append({
                    "nom": user.get("full_name", "Membre"),
                    "email": user.get("email", ""),
                    "taches_actives": len(active_tasks),
                    "taches_en_retard": len(late_tasks),
                    "derniere_activite_jours": max(0, last_activity_days)
                })

        projects.append({
            "data": {
                "nom": project.get("name", "Projet Sans Nom"),
                "progression": project.get("progress_percentage", 0),
                "deadline_jours": 14, # Par défaut si non spécifié
                "scrum_master_nom": scrum_master["nom"],
                "scrum_master_email": scrum_master["email"]
            },
            "membres": membres_data
        })
    
    return projects

async def run_automatic_analysis():
    """Tâche périodique d'analyse globale."""
    print(f"[scheduler] 🕒 Démarrage du scan automatique ({datetime.utcnow()})")
    
    try:
        client = AsyncIOMotorClient(MONGO_URI)
        db = client[DB_NAME]
        
        projects_to_analyse = await get_real_project_data(db)
        print(f"[scheduler] 📊 {len(projects_to_analyse)} projets à analyser.")
        
        for project in projects_to_analyse:
            print(f"[scheduler] 🔍 Analyse de: {project['data']['nom']}...")
            try:
                # Appel de l'agent (envoie l'email automatiquement si besoin)
                result = analyser_risques(project["data"], project["membres"])
                
                if result.get("email_envoye"):
                    print(f"[scheduler] 📧 ALERTE ENVOYÉE pour {project['data']['nom']}")
                else:
                    print(f"[scheduler] ✅ Analyse terminée pour {project['data']['nom']} (Pas d'alerte critique)")
                
            except Exception as e:
                print(f"[scheduler] ❌ Erreur analyse {project['data']['nom']}: {e}")
                
        client.close()
    except Exception as e:
        print(f"[scheduler] ❌ Erreur critique scheduler: {e}")

async def scheduler_loop():
    """Boucle infinie du scheduler."""
    # Attente initiale pour laisser les bases démarrer
    await asyncio.sleep(10)
    
    while True:
        await run_automatic_analysis()
        print(f"[scheduler] 😴 Prochain scan dans {SCAN_INTERVAL_MINUTES} minutes.")
        await asyncio.sleep(SCAN_INTERVAL_MINUTES * 60)
