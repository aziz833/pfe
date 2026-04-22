import asyncio
from datetime import datetime
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from .agent import analyser_risques
from .scheduler import scheduler_loop, run_automatic_analysis

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Start scheduler in background
    task = asyncio.create_task(scheduler_loop())
    yield
    # Cleanup if needed
    task.cancel()

app = FastAPI(
    title="Agent Risque — SMA NETINFO",
    description="Microservice d'analyse de risques IT Scrum via LangChain + Groq",
    version="1.1.0",
    lifespan=lifespan
)

# Allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class Membre(BaseModel):
    nom: str
    email: Optional[str] = ""
    taches_actives: int = 0
    derniere_activite_jours: int = 0
    taches_en_retard: int = 0


class ProjetInput(BaseModel):
    nom: str
    progression: int
    deadline_jours: int
    scrum_master_nom: str
    scrum_master_email: str
    membres: List[Membre]


def _compute_heuristic_score(project: dict, membres: list, deadline_days) -> dict:
    """
    Calcule un score de risque (0-100) sans LLM, basé sur des heuristiques:
    - Statut du projet
    - Progression vs deadline
    - Nombre de membres
    - Tâches en retard / membres inactifs
    """
    score = 0
    raisons = []

    # 1. Statut du projet
    status = project.get("status", "ON_TRACK")
    if status == "DELAYED":
        score += 35
        raisons.append("Projet en retard")
    elif status == "AT_RISK":
        score += 22
        raisons.append("Projet à risque")
    else:
        score += 5

    # 2. Progression
    progression = project.get("progress_percentage", 0)
    if progression == 0:
        score += 25
        raisons.append("Aucune progression enregistrée")
    elif progression < 20:
        score += 20
        raisons.append(f"Progression très faible ({progression}%)")
    elif progression < 40:
        score += 12
        raisons.append(f"Progression insuffisante ({progression}%)")
    elif progression < 60:
        score += 6

    # 3. Deadline imminente + faible progression
    if deadline_days is not None and deadline_days <= 7 and progression < 80:
        score += 20
        raisons.append(f"Deadline dans {deadline_days}j avec {progression}% fait")
    elif deadline_days is not None and deadline_days <= 14 and progression < 50:
        score += 10
        raisons.append(f"Deadline dans {deadline_days}j avec seulement {progression}%")
    elif deadline_days is not None and deadline_days < 0:
        score += 30
        raisons.append(f"Deadline dépassée de {abs(deadline_days)} jour(s) !")

    # 4. Pas de membres
    if not membres:
        score += 15
        raisons.append("Aucun membre assigné")

    # 5. Tâches en retard
    total_retard = sum(m.get("taches_en_retard", 0) for m in membres)
    if total_retard >= 3:
        score += 15
        raisons.append(f"{total_retard} tâches en retard dans l'équipe")
    elif total_retard > 0:
        score += 8
        raisons.append(f"{total_retard} tâche(s) en retard")

    # 6. Membres inactifs
    inactive = [m for m in membres if m.get("derniere_activite_jours", 0) >= 3]
    if inactive:
        score += min(10, len(inactive) * 5)
        raisons.append(f"{len(inactive)} membre(s) inactif(s) ≥3j")

    # Clamp 0-100
    score = max(0, min(100, score))

    if score >= 70:
        niveau = "critique"
        resume = f"Risque CRITIQUE — {'; '.join(raisons[:2])}"
    elif score >= 45:
        niveau = "eleve"
        resume = f"Risque élevé — {'; '.join(raisons[:2])}"
    elif score >= 20:
        niveau = "moyen"
        resume = f"Risque modéré — {raisons[0] if raisons else ''}"
    else:
        niveau = "faible"
        resume = "Projet en bonne santé ✅"

    return {"score_global": score, "niveau_risque": niveau, "resume": resume, "raisons": raisons}


@app.get("/risque-scores-fast")
async def risque_scores_fast():
    """
    ⚡ Calcul INSTANTANÉ des scores de risque pour TOUS les projets (sans LLM).
    Utilise des heuristiques: statut, progression, deadline, équipe, tâches.
    Keyed par project_id. Envoie email automatique si score >= 70 (critique).
    """
    import os
    from motor.motor_asyncio import AsyncIOMotorClient
    from bson import ObjectId
    from .email_service import send_risk_email

    MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
    DB_NAME = os.getenv("DB_NAME", "project_manager_db")

    client = AsyncIOMotorClient(MONGO_URI)
    db = client[DB_NAME]
    scores = []

    try:
        # Tous les projets (y compris les terminés — pour affichage complet)
        cursor = db["projects"].find({})
        async for project in cursor:
            p_id = str(project["_id"])
            p_name = project.get("name", "Projet Sans Nom")

            # Deadline en jours restants
            deadline_days = None
            if project.get("timeline_end"):
                try:
                    end_dt = datetime.fromisoformat(str(project["timeline_end"]).replace("Z", ""))
                    deadline_days = (end_dt - datetime.utcnow()).days
                except Exception:
                    deadline_days = 14

            # Membres + stats tâches
            membres = []
            for m_id in project.get("team_members", []):
                if not ObjectId.is_valid(m_id):
                    continue
                user = await db["users"].find_one({"_id": ObjectId(m_id)})
                if not user:
                    continue
                tasks = await db["tasks"].find(
                    {"project_id": p_id, "assigned_to": m_id}
                ).to_list(length=None)

                late_tasks = [
                    t for t in tasks
                    if t.get("status") != "DONE" and t.get("deadline")
                    and datetime.fromisoformat(str(t["deadline"]).replace("Z", "")) < datetime.utcnow()
                ]
                last_activity_days = 0
                if tasks:
                    try:
                        last_update = max([
                            datetime.fromisoformat(str(t.get("updated_at", datetime.utcnow())).replace("Z", ""))
                            for t in tasks
                        ])
                        last_activity_days = (datetime.utcnow() - last_update).days
                    except Exception:
                        last_activity_days = 0

                membres.append({
                    "nom": user.get("full_name", "Membre"),
                    "email": user.get("email", ""),
                    "taches_en_retard": len(late_tasks),
                    "derniere_activite_jours": max(0, last_activity_days)
                })

            # Score heuristique
            result = _compute_heuristic_score(project, membres, deadline_days)

            # Email automatique si critique
            email_envoye = False
            if result["niveau_risque"] == "critique":
                lead_id = project.get("lead_id")
                if lead_id and ObjectId.is_valid(lead_id):
                    lead = await db["users"].find_one({"_id": ObjectId(lead_id)})
                    if lead and lead.get("email"):
                        risques_email = [{
                            "niveau": "critique",
                            "description": r,
                            "recommandation": "Action urgente requise par le Scrum Master",
                            "membre_concerne": None
                        } for r in result["raisons"]]
                        email_envoye = send_risk_email(
                            to_email=lead["email"],
                            scrum_master_name=lead.get("full_name", "Scrum Master"),
                            risques=risques_email,
                            projet_nom=p_name
                        )

            scores.append({
                "project_id": p_id,
                "nom": p_name,
                "score_global": result["score_global"],
                "niveau_risque": result["niveau_risque"],
                "resume": result["resume"],
                "raisons": result["raisons"],
                "email_envoye": email_envoye,
            })

        return {
            "timestamp": str(datetime.utcnow()),
            "total": len(scores),
            "scores": scores
        }
    finally:
        client.close()


@app.post("/risque")
async def analyser(input: ProjetInput):
    if not input.nom:
        raise HTTPException(status_code=400, detail="Nom projet manquant")

    result = analyser_risques(
        projet_data=input.dict(),
        membres_data=[m.dict() for m in input.membres]
    )

    if "error" in result:
        raise HTTPException(status_code=500, detail=result["error"])

    return {
        "agent": "risque",
        "projet": input.nom,
        "result": result
    }


@app.get("/trigger-auto")
async def trigger_auto(background_tasks: BackgroundTasks):
    """Force un scan automatique en arrière-plan."""
    background_tasks.add_task(run_automatic_analysis)
    return {"message": "Scan automatique global déclenché en arrière-plan 🚀"}


@app.get("/analyse-globale")
async def analyse_globale():
    """Effectue une analyse LLM en temps réel de tous les projets de la base."""
    import os
    from motor.motor_asyncio import AsyncIOMotorClient
    from .scheduler import get_real_project_data
    
    MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
    DB_NAME = os.getenv("DB_NAME", "project_manager_db")
    
    client = AsyncIOMotorClient(MONGO_URI)
    db = client[DB_NAME]
    
    try:
        # 1. Récupérer les données réelles
        projects_to_analyse = await get_real_project_data(db)
        
        results = []
        for project in projects_to_analyse:
            # 2. Analyser chaque projet
            try:
                analysis = analyser_risques(project["data"], project["membres"])
                results.append({
                    "nom": project["data"]["nom"],
                    "analysis": analysis
                })
            except Exception as e:
                results.append({
                    "nom": project["data"]["nom"],
                    "error": str(e)
                })
        
        return {
            "timestamp": str(datetime.utcnow()),
            "projects_count": len(results),
            "results": results
        }
    finally:
        client.close()


@app.get("/risque-scores")
async def risque_scores():
    """Score de risque LLM (lent mais précis) pour tous les projets actifs."""
    import os
    from motor.motor_asyncio import AsyncIOMotorClient
    from .scheduler import get_real_project_data

    MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
    DB_NAME = os.getenv("DB_NAME", "project_manager_db")

    client = AsyncIOMotorClient(MONGO_URI)
    db = client[DB_NAME]

    scores = []
    try:
        projects_to_analyse = await get_real_project_data(db)
        for project in projects_to_analyse:
            try:
                analysis = analyser_risques(project["data"], project["membres"])
                score = analysis.get("score_global", 0)

                # Determine risk level label from score
                if score >= 75:
                    niveau = "critique"
                elif score >= 50:
                    niveau = "eleve"
                elif score >= 25:
                    niveau = "moyen"
                else:
                    niveau = "faible"

                scores.append({
                    "nom": project["data"]["nom"],
                    "score_global": score,
                    "niveau_risque": niveau,
                    "email_envoye": analysis.get("email_envoye", False),
                    "resume": analysis.get("resume", ""),
                })
            except Exception as e:
                scores.append({
                    "nom": project["data"]["nom"],
                    "score_global": 0,
                    "niveau_risque": "inconnu",
                    "error": str(e)
                })
        return {
            "timestamp": str(datetime.utcnow()),
            "total": len(scores),
            "scores": scores
        }
    finally:
        client.close()


@app.get("/health")
async def health():
    return {"status": "Agent Risque opérationnel ✅"}
