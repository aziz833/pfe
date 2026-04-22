from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from .agent import generer_planning

app = FastAPI(title="Agent Planning - SMA NETINFO")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Competence(BaseModel):
    nom: str
    role: str

class PlanningInput(BaseModel):
    description: str
    requirements: dict = {}
    nb_devs: int = 3
    competences: List[Competence] = []
    date_debut: str = "2026-01-05"
    budget: str = "Non défini"
    projet_id: Optional[str] = None

@app.post("/planning")
async def planning(input: PlanningInput):
    if not input.description:
        raise HTTPException(
            status_code=400,
            detail="Description manquante"
        )
    result = generer_planning(
        input.description,
        input.requirements,
        input.nb_devs,
        [c.dict() for c in input.competences],
        input.date_debut,
        input.budget
    )
    return {
        "agent": "planning",
        "projet_id": input.projet_id or "N/A",
        "result": result
    }

@app.get("/health")
async def health():
    return {"status": "Agent Planning opérationnel"}
