import os
import json
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

load_dotenv()

llm = ChatGroq(
    model="llama-3.3-70b-versatile",
    api_key=os.getenv("GROQ_API_KEY"),
    temperature=0.3
)

from .prompts import PLANNING_PROMPT
prompt = ChatPromptTemplate.from_template(PLANNING_PROMPT)
chain = prompt | llm | StrOutputParser()

import re

def _extract_json(text: str) -> str:
    """Extract JSON from LLM response, stripping markdown fences if present."""
    if not text:
        return ""
    text = text.strip()
    
    # Remove markdown code fences
    if "```" in text:
        parts = text.split("```")
        for part in parts:
            part = part.strip()
            if part.startswith("json"):
                part = part[4:].strip()
            if part.startswith("{"):
                return part
    
    # Try to find JSON object directly
    match = re.search(r'\{[\s\S]*\}', text)
    if match:
        return match.group(0)
    return text

def generer_planning(
    description: str,
    requirements: dict,
    nb_devs: int,
    competences: list,
    date_debut: str,
    budget: str
) -> dict:
    result = "N/A"
    try:
        result = chain.invoke({
            "description": description,
            "requirements": json.dumps(
                requirements,
                ensure_ascii=False
            ),
            "nb_devs": nb_devs,
            "competences": json.dumps(
                competences,
                ensure_ascii=False
            ),
            "date_debut": date_debut,
            "budget": budget
        })

        if not result or not result.strip():
            print(f"[Agent Planning] WARNING: LLM returned an empty response")
            return {"error": "L'IA a retourné une réponse vide. Veuillez réessayer."}

        clean = _extract_json(result)
        if not clean:
            print(f"[Agent Planning] WARNING: Failed to extract JSON from response: {result}")
            return {"error": "Format de réponse IA invalide (pas de JSON trouvé)."}

        return json.loads(clean)
    except json.JSONDecodeError as e:
        print(f"[Agent Planning] ERROR: JSON Decode Error. Raw response: {result}")
        return {
            "error": f"Erreur parsing JSON: {str(e)}",
            "raw_response": result
        }
    except Exception as e:
        print(f"[Agent Planning] ERROR: General Error: {str(e)}")
        return {"error": str(e)}
