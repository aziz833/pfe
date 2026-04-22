import os
import json
import re
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from .prompts import RISK_PROMPT
from .email_service import send_risk_email

load_dotenv()

llm = ChatGroq(
    model="llama-3.1-8b-instant",
    api_key=os.getenv("GROQ_API_KEY"),
    temperature=0.3
)

prompt = ChatPromptTemplate.from_template(RISK_PROMPT)
chain = prompt | llm | StrOutputParser()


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


def analyser_risques(projet_data: dict, membres_data: list) -> dict:
    result = "N/A"
    try:
        result = chain.invoke({
            "projet_data": json.dumps(projet_data, ensure_ascii=False),
            "membres_data": json.dumps(membres_data, ensure_ascii=False)
        })

        if not result or not result.strip():
            print(f"[Agent Risque] WARNING: LLM returned an empty response for {projet_data.get('nom')}")
            return {"error": "L'IA a retourné une réponse vide. Veuillez réessayer."}

        clean = _extract_json(result)
        if not clean:
            print(f"[Agent Risque] WARNING: Failed to extract JSON from response: {result}")
            return {"error": "Format de réponse IA invalide (pas de JSON trouvé)."}

        analyse = json.loads(clean)

        # Send email for critical/elevated risks
        risques_critiques = [
            r for r in analyse.get("risques", [])
            if r.get("niveau") in ["critique", "eleve"]
        ]

        email_envoye = False
        if risques_critiques:
            scrum_email = projet_data.get("scrum_master_email")
            if scrum_email:
                email_envoye = send_risk_email(
                    to_email=scrum_email,
                    scrum_master_name=projet_data.get("scrum_master_nom", "Scrum Master"),
                    risques=risques_critiques,
                    projet_nom=projet_data.get("nom", "Projet")
                )

        analyse["email_envoye"] = email_envoye
        return analyse

    except json.JSONDecodeError as e:
        print(f"[Agent Risque] ERROR: JSON Decode Error. Raw response: {result}")
        return {
            "error": f"Erreur parsing JSON: {str(e)}",
            "raw_response": result
        }
    except Exception as e:
        print(f"[Agent Risque] ERROR: General Error: {str(e)}")
        return {"error": str(e)}
