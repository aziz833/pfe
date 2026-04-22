from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
from .agent import analyser_innovations

app = FastAPI(title="Agent Innovation - SMA NETINFO")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class InnovationInput(BaseModel):
    domaine: str
    description: str
    technologies_actuelles: List[str] = []

@app.post("/innovation")
async def innovation(input: InnovationInput):
    if not input.description:
        raise HTTPException(
            status_code=400,
            detail="Description manquante"
        )
    result = analyser_innovations(
        input.domaine,
        input.description,
        input.technologies_actuelles
    )
    return {
        "agent": "innovation",
        "result": result
    }

@app.get("/health")
async def health():
    return {"status": "Agent Innovation opérationnel"}
