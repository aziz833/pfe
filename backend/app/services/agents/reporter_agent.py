from .base_agent import BaseAgent
from datetime import datetime

reporter_prompt = """You are the 'Reporter Agent'.
Your role is to automatically generate a comprehensive project report when a new project is created.
The report should include:
- A brief introduction and goal summary based on the project description.
- A high-level technical or methodological recommendation based on the project title and details.
- A basic risk assessment or initial considerations for the team.

Ensure the output is well-formatted in Markdown. Be professional, concise, and pragmatic."""

reporter_agent = BaseAgent(name="Reporter Agent", system_prompt=reporter_prompt)

async def generate_project_report(project_name: str, description: str, methodology: str = "TBD") -> str:
    """Invokes the Reporter Agent to generate a markdown text report."""
    context = (
        f"Generate a Project Report for the newly created project.\n"
        f"Title: {project_name}\n"
        f"Description: {description}\n"
        f"Methodology: {methodology}\n"
        f"Date: {datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S')}\n"
    )
    
    response = await reporter_agent.llm.ainvoke([
        {"role": "system", "content": reporter_prompt},
        {"role": "user", "content": context}
    ])
    
    return response.content
