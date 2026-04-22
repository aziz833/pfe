import os
import json
from typing import List, Dict
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser
from pydantic import BaseModel, Field

# Define Output Schemas
class ProgressAnalysis(BaseModel):
    calculated_progress: float = Field(description="Progression calculée de 0 à 100")
    velocity_status: str = Field(description="Statut de vélocité: stable, slowing, accelerating")
    bottlenecks: List[str] = Field(description="Points de blocage identifiés")
    recommendation: str = Field(description="Conseil pour améliorer la progression")

class RiskAnalysis(BaseModel):
    risk_level: str = Field(description="Niveau de risque: LOW, MEDIUM, HIGH, CRITICAL")
    reasons: List[str] = Field(description="Raisons du risque")
    delayed_probability: float = Field(description="Probabilité de retard en %")
    is_blocked: bool = Field(description="Est-ce que la tâche est bloquée ?")

class MeetingSuggestion(BaseModel):
    needs_meeting: bool = Field(description="Une réunion est-elle nécessaire ?")
    suggested_agenda: List[str] = Field(description="Points à l'ordre du jour")
    ai_message: str = Field(description="Message généré pour inviter le développeur")
    urgency: str = Field(description="Urgence de la réunion")

# Initialize LLM
llm_70b = ChatGroq(
    model="llama-3.3-70b-versatile",
    api_key=os.getenv("GROQ_API_KEY"),
    temperature=0.2
)

# Agents Logic
async def analyze_task_progress(task_data: dict, history: List[dict]) -> Dict:
    parser = JsonOutputParser(pydantic_object=ProgressAnalysis)
    prompt = ChatPromptTemplate.from_template(
        "Tu es l'Agent Progress. Analyse la progression de cette tâche en fonction des sous-tâches, des livrables et de l'activité.\n"
        "Tâche: {task}\n"
        "Historique: {history}\n"
        "{format_instructions}"
    )
    chain = prompt | llm_70b | parser
    return await chain.ainvoke({
        "task": json.dumps(task_data),
        "history": json.dumps(history),
        "format_instructions": parser.get_format_instructions()
    })

async def detect_task_risks(task_data: dict, project_context: dict) -> Dict:
    parser = JsonOutputParser(pydantic_object=RiskAnalysis)
    prompt = ChatPromptTemplate.from_template(
        "Tu es l'Agent Risk. Évalue les risques de retard ou de blocage pour cette tâche.\n"
        "Tâche: {task}\n"
        "Projet: {project}\n"
        "{format_instructions}"
    )
    chain = prompt | llm_70b | parser
    return await chain.ainvoke({
        "task": json.dumps(task_data),
        "project": json.dumps(project_context),
        "format_instructions": parser.get_format_instructions()
    })

async def suggest_agile_meeting(task_data: dict, risk_analysis: dict) -> Dict:
    parser = JsonOutputParser(pydantic_object=MeetingSuggestion)
    prompt = ChatPromptTemplate.from_template(
        "Tu es l'Agent Meeting. Si la tâche est à risque ou bloquée, propose une réunion Scrum.\n"
        "Tâche: {task}\n"
        "Analyse Risque: {risk}\n"
        "{format_instructions}"
    )
    chain = prompt | llm_70b | parser
    return await chain.ainvoke({
        "task": json.dumps(task_data),
        "risk": json.dumps(risk_analysis),
        "format_instructions": parser.get_format_instructions()
    })
