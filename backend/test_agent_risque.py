import requests
import json

payload = {
    "nom": "Systeme Multi-Agent SMA",
    "progression": 20,
    "deadline_jours": 10,
    "scrum_master_nom": "Aziz Benrejeb",
    "scrum_master_email": "azizbenrajeb50@gmail.com",
    "membres": [
        {"nom": "Mohamed Amine", "email": "", "taches_actives": 3, "derniere_activite_jours": 4, "taches_en_retard": 1},
        {"nom": "Yosr",          "email": "", "taches_actives": 2, "derniere_activite_jours": 1, "taches_en_retard": 0},
        {"nom": "Hiba",          "email": "", "taches_actives": 5, "derniere_activite_jours": 2, "taches_en_retard": 2},
        {"nom": "Tassnime",      "email": "", "taches_actives": 1, "derniere_activite_jours": 6, "taches_en_retard": 0},
    ],
}

print("Envoi de la requete vers http://localhost:8003/risque ...")
print("-" * 55)

try:
    response = requests.post("http://localhost:8003/risque", json=payload, timeout=60)
    data = response.json()
    result = data.get("result", {})

    print(f"\n PROJET       : {data.get('projet')}")
    print(f" SCORE GLOBAL : {result.get('score_global', '??')}/100")
    print(f" RESUME       : {result.get('resume', '')}")
    print(f" EMAIL ENVOYE : {'OUI' if result.get('email_envoye') else 'NON'}")
    print(f"\n ACTION URGENTE:")
    print(f"   {result.get('action_urgente', '')}")

    risques = result.get("risques", [])
    print(f"\n {len(risques)} RISQUE(S) DETECTE(S):")
    print("-" * 55)
    for i, r in enumerate(risques, 1):
        niveau = r.get("niveau", "").upper()
        emoji = {"CRITIQUE": "🔴", "ELEVE": "🟡", "MOYEN": "🟢", "FAIBLE": "⚪"}.get(niveau, "•")
        print(f"  {i}. {emoji} [{niveau}] {r.get('description', '')}")
        if r.get("membre_concerne"):
            print(f"      Membre  : {r['membre_concerne']}")
        print(f"      Action  : {r.get('recommandation', '')}")
        print()

except Exception as e:
    print(f"\n ERREUR: {e}")
    print("Verifiez que le serveur tourne sur le port 8003")
