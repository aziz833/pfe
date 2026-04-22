import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
import os


def _build_html(scrum_master_name: str, risques: list, projet_nom: str) -> str:
    rows = "".join([f"""
    <div style="border-left: 4px solid {"#EF4444" if r["niveau"] == "critique" else "#F59E0B" if r["niveau"] == "eleve" else "#10B981"};
      padding: 16px; margin: 12px 0; background: white;
      border-radius: 0 10px 10px 0; border-top: 1px solid #E2E8F0;
      border-right: 1px solid #E2E8F0; border-bottom: 1px solid #E2E8F0;">
      <h3 style="margin: 0 0 8px 0; color: #0F172A; font-size: 15px;">
        {"🔴" if r["niveau"] == "critique" else "🟡" if r["niveau"] == "eleve" else "🟢"}
        {r["description"]}
      </h3>
      <p style="color: #64748B; margin: 4px 0; font-size: 13px;">
        👤 Membre: <strong>{r.get("membre_concerne") or "N/A"}</strong>
      </p>
      <p style="color: #2563EB; margin: 4px 0; font-size: 13px;">
        💡 {r["recommandation"]}
      </p>
    </div>
    """ for r in risques])

    return f"""
    <html>
    <body style="font-family: Arial; padding: 20px; background-color: #F8FAFC;">
      <div style="max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #0F172A, #1E3A5F);
                    padding: 28px 24px; border-radius: 12px; margin-bottom: 24px;">
          <h1 style="color: white; margin: 0 0 8px 0; font-size: 22px;">
            ⚠️ NETINFO SMA — Alerte Risques
          </h1>
          <p style="color: #94A3B8; margin: 0; font-size: 14px;">
            Projet: <strong style="color: #00CCCC;">{projet_nom}</strong>
          </p>
        </div>

        <div style="background: white; padding: 20px; border-radius: 12px;
                    margin-bottom: 16px; border: 1px solid #E2E8F0;">
          <p style="color: #334155; margin: 0 0 8px 0;">
            Bonjour <strong>{scrum_master_name}</strong>,
          </p>
          <p style="color: #334155; margin: 0;">
            L'Agent Risque a détecté
            <strong style="color: #EF4444;">{len(risques)} risque(s)</strong>
            nécessitant votre attention immédiate.
          </p>
        </div>

        {rows}

        <div style="background: linear-gradient(135deg, #EFF6FF, #E0F2FE);
                    padding: 18px; border-radius: 10px; margin-top: 20px;
                    border: 1px solid #BFDBFE;">
          <p style="color: #1E40AF; margin: 0; font-weight: bold;">
            🚀 Action urgente: Connectez-vous sur SMA pour gérer
            ces risques immédiatement.
          </p>
        </div>

        <div style="text-align: center; margin-top: 28px; padding-top: 16px;
                    border-top: 1px solid #E2E8F0;">
          <p style="color: #94A3B8; font-size: 11px; margin: 0;">
            NETINFO SMA — Système Multi-Agent — NetInfo Nabeul 2026
          </p>
        </div>
      </div>
    </body>
    </html>
    """


def _get_smtp_config() -> dict | None:
    """
    Determine SMTP provider from environment variables.
    Supports: Mailtrap (sandbox), Gmail (with App Password).
    Returns None if not configured.
    """
    provider = os.getenv("EMAIL_PROVIDER", "mailtrap").lower()

    if provider == "mailtrap":
        username = os.getenv("MAILTRAP_USER", "").strip()
        password = os.getenv("MAILTRAP_PASS", "").strip()
        if username and password:
            return {
                "host": "sandbox.smtp.mailtrap.io",
                "port": 587,
                "username": username,
                "password": password,
                "use_tls": True,
            }

    elif provider == "gmail":
        user = os.getenv("EMAIL_FROM", "").strip()
        pwd = os.getenv("EMAIL_PASSWORD", "").strip()
        if user and pwd and pwd != "your_app_password":
            return {
                "host": "smtp.gmail.com",
                "port": 587,
                "username": user,
                "password": pwd,
                "use_tls": True,
            }

    return None


def send_risk_email(
    to_email: str,
    scrum_master_name: str,
    risques: list,
    projet_nom: str
) -> bool:
    """
    Envoie un email d'alerte risques via Mailtrap ou Gmail.
    Retourne True si envoi réussi, False sinon (sans bloquer l'analyse).
    """
    config = _get_smtp_config()

    if not config:
        provider = os.getenv("EMAIL_PROVIDER", "mailtrap")
        print(
            f"[email_service] ⚠️  Provider '{provider}' non configuré.\n"
            "  → Configurez MAILTRAP_USER + MAILTRAP_PASS dans .env\n"
            "  → Créez un compte gratuit sur mailtrap.io"
        )
        return False

    if not to_email:
        print("[email_service] ⚠️  Email destinataire manquant — email ignoré")
        return False

    email_from = os.getenv("EMAIL_FROM", "noreply@sma-netinfo.tn")
    html = _build_html(scrum_master_name, risques, projet_nom)

    msg = MIMEMultipart("alternative")
    msg["Subject"] = (
        f"⚠️ SMA Alert — {len(risques)} risque(s) détecté(s) — {projet_nom}"
    )
    msg["From"] = email_from
    msg["To"] = to_email
    msg.attach(MIMEText(html, "html"))

    try:
        with smtplib.SMTP(config["host"], config["port"], timeout=15) as server:
            server.ehlo()
            if config["use_tls"]:
                server.starttls()
                server.ehlo()
            server.login(config["username"], config["password"])
            server.sendmail(email_from, to_email, msg.as_string())

        print(
            f"[email_service] ✅ Email envoyé à {to_email} "
            f"via {config['host']}:{config['port']}"
        )
        return True

    except smtplib.SMTPAuthenticationError:
        print(
            f"[email_service] ❌ Authentification échouée sur {config['host']}.\n"
            "  → Vérifiez MAILTRAP_USER et MAILTRAP_PASS dans .env"
        )
    except Exception as e:
        print(f"[email_service] ❌ Envoi impossible: {e}")

    return False
