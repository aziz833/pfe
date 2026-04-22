import os
import json
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

load_dotenv()

llm = ChatGroq(
    model="llama-3.1-8b-instant",
    api_key=os.getenv("GROQ_API_KEY"),
    temperature=0.7
)

from .prompts import INNOVATION_PROMPT
prompt = ChatPromptTemplate.from_template(INNOVATION_PROMPT)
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

def analyser_innovations(
    domaine: str,
    description: str,
    technologies_actuelles: list
) -> dict:
    result = "N/A"
    try:
        result = chain.invoke({
            "domaine": domaine,
            "description": description,
            "technologies_actuelles": json.dumps(
                technologies_actuelles,
                ensure_ascii=False
            )
        })

        if not result or not result.strip():
            print(f"[Agent Innovation] WARNING: LLM returned an empty response")
            return {"error": "L'IA a retourné une réponse vide. Veuillez réessayer."}

        clean = _extract_json(result)
        if not clean:
            print(f"[Agent Innovation] WARNING: Failed to extract JSON from response: {result}")
            return {"error": "Format de réponse IA invalide (pas de JSON trouvé)."}

        return json.loads(clean)
    except json.JSONDecodeError as e:
        print(f"[Agent Innovation] ERROR: JSON Decode Error. Raw response: {result}")
        return {
            "error": f"Erreur parsing JSON: {str(e)}",
            "raw_response": result
        }
    except Exception as e:
        print(f"[Agent Innovation] ERROR: General Error: {str(e)}")
        return {"error": str(e)}
