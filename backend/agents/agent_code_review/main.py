from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from .agent import analyser_code

app = FastAPI(title="Agent Code Review - SMA NETINFO")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class CodeInput(BaseModel):
    code: str
    langage: str = "Python"
    tache_nom: str = "Tâche"
    developpeur_nom: str = ""

@app.post("/code-review")
async def code_review(input: CodeInput):
    if not input.code:
        raise HTTPException(
            status_code=400,
            detail="Code manquant"
        )
    result = analyser_code(
        input.code,
        input.langage,
        input.tache_nom
    )
    return {
        "agent": "code_review",
        "developpeur": input.developpeur_nom,
        "tache": input.tache_nom,
        "result": result
    }

@app.get("/health")
async def health():
    return {"status": "Agent Code Review opérationnel"}
