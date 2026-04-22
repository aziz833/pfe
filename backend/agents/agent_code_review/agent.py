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
    temperature=0.1
)

from .prompts import CODE_REVIEW_PROMPT
prompt = ChatPromptTemplate.from_template(CODE_REVIEW_PROMPT)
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

def analyser_code(
    code: str,
    langage: str,
    tache_nom: str
) -> dict:
    result = "N/A"
    try:
        result = chain.invoke({
            "code": code,
            "langage": langage,
            "tache_nom": tache_nom
        })

        if not result or not result.strip():
            print(f"[Agent Code Review] WARNING: LLM returned an empty response")
            return {"error": "L'IA a retourné une réponse vide. Veuillez réessayer."}

        clean = _extract_json(result)
        if not clean:
            print(f"[Agent Code Review] WARNING: Failed to extract JSON from response: {result}")
            return {"error": "Format de réponse IA invalide (pas de JSON trouvé)."}

        return json.loads(clean)
    except json.JSONDecodeError as e:
        print(f"[Agent Code Review] ERROR: JSON Decode Error. Raw response: {result}")
        return {
            "error": f"Erreur parsing JSON: {str(e)}",
            "raw_response": result
        }
    except Exception as e:
        print(f"[Agent Code Review] ERROR: General Error: {str(e)}")
        return {"error": str(e)}
