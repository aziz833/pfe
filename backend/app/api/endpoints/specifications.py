from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from fastapi.responses import Response
from app.core.db import get_database
from app.models.specification import SpecificationResponse
from app.api.deps import get_current_user, check_manager_role
from bson import ObjectId
from datetime import datetime
import markdown
from xhtml2pdf import pisa
from io import BytesIO
from app.services.agents.workflow_service import generate_and_assign_tasks
from typing import List
import docx
from docx.shared import Pt
import re

router = APIRouter()

@router.get("/", response_model=List[SpecificationResponse])
async def list_specifications(current_user: dict = Depends(get_current_user)):
    db = get_database()
    specs_cursor = db["specifications"].find()
    specs = await specs_cursor.to_list(length=100)
    for s in specs:
        s["id"] = str(s.pop("_id"))
    return specs

@router.get("/{spec_id}/pdf")
async def download_specification_pdf(spec_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    if not ObjectId.is_valid(spec_id):
        raise HTTPException(status_code=400, detail="Invalid specification ID")
    
    spec = await db["specifications"].find_one({"_id": ObjectId(spec_id)})
    if not spec:
        raise HTTPException(status_code=404, detail="Specification not found")
    
    # Convert markdown to HTML
    html_content = f"""
    <html>
    <head>
        <style>
            @page {{
                margin: 2cm;
                @bottom-right {{
                    content: "Page " counter(page);
                }}
            }}
            body {{ 
                font-family: 'Helvetica', 'Arial', sans-serif; 
                line-height: 1.6;
                color: #334155;
            }}
            .header {{
                text-align: center;
                border-bottom: 2px solid #00BCD4;
                margin-bottom: 30px;
                padding-bottom: 20px;
            }}
            h1 {{ color: #0f172a; font-size: 28pt; margin-bottom: 0; }}
            h2 {{ color: #00BCD4; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px; margin-top: 25pt; font-size: 18pt; }}
            h3 {{ color: #1e293b; margin-top: 15pt; font-size: 14pt; }}
            p {{ margin-bottom: 10pt; }}
            .summary {{
                background-color: #f8fafc;
                padding: 15px;
                border-left: 4px solid #00BCD4;
                margin-bottom: 20px;
                font-style: italic;
            }}
            table {{
                width: 100%;
                border-collapse: collapse;
                margin-bottom: 20px;
            }}
            th, td {{
                border: 1px solid #e2e8f0;
                padding: 10px;
                text-align: left;
            }}
            th {{
                background-color: #f1f5f9;
                font-weight: bold;
            }}
            .page-break {{ page-break-before: always; }}
        </style>
    </head>
    <body>
        <div class="header">
            <h1>Cahier des Charges</h1>
            <p style="font-size: 14pt; color: #64748b;">Projet : {spec['project_title']}</p>
        </div>
        
        <div class="summary">
            <strong>Résumé :</strong> {spec['project_summary']}
        </div>
        
        {markdown.markdown(spec['markdown_content'], extensions=['extra', 'codehilite', 'tables'])}
    </body>
    </html>
    """
    
    # Generate PDF
    result = BytesIO()
    pisa_status = pisa.CreatePDF(BytesIO(html_content.encode("utf-8")), dest=result)
    
    if pisa_status.err:
        raise HTTPException(status_code=500, detail="Failed to generate PDF")
    
    pdf_content = result.getvalue()
    result.close()
    
    filename = f"specification_{spec['project_title'].replace(' ', '_')}.pdf"
    
    return Response(
        content=pdf_content,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename={filename}"
        }
    )

@router.delete("/{spec_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_specification(spec_id: str, current_user: dict = Depends(check_manager_role)):
    db = get_database()
    if not ObjectId.is_valid(spec_id):
        raise HTTPException(status_code=400, detail="Invalid ID")
        
    result = await db["specifications"].delete_one({"_id": ObjectId(spec_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Specification not found")
    
    return None

@router.post("/import", response_model=SpecificationResponse)
async def import_specification(
    project_id: str = Form(...),
    file: UploadFile = File(...),
    current_user: dict = Depends(check_manager_role)
):
    db = get_database()
    if not ObjectId.is_valid(project_id):
        raise HTTPException(status_code=400, detail="Invalid project ID")
    
    # Read file content
    content = await file.read()
    markdown_text = content.decode("utf-8")
    
    # Get project info for context
    project = await db["projects"].find_one({"_id": ObjectId(project_id)})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # 1. Delete existing specifications for this project (One spec rule)
    await db["specifications"].delete_many({"project_id": project_id})
    
    # 2. Create new specification
    new_spec = {
        "project_id": project_id,
        "project_title": project["name"],
        "project_summary": project["description"][:200],
        "markdown_content": markdown_text,
        "methodology": "SCRUM",
        "created_at": datetime.utcnow()
    }
    
    result = await db["specifications"].insert_one(new_spec)
    created_spec = await db["specifications"].find_one({"_id": result.inserted_id})
    created_spec["id"] = str(created_spec.pop("_id"))
    
    # 3. Trigger Task Regeneration (Automatically update tasks)
    # We run this in the background (or wait for it)
    try:
        await generate_and_assign_tasks(project_id, project["name"], markdown_text)
    except Exception as e:
        print(f"Error during task regeneration after import: {str(e)}")
        # We don't fail the whole request because the spec was saved
        
    return created_spec

@router.post("/generate/{project_id}", response_model=SpecificationResponse)
async def generate_specification(project_id: str, current_user: dict = Depends(check_manager_role)):
    db = get_database()
    if not ObjectId.is_valid(project_id):
        raise HTTPException(status_code=400, detail="Invalid project ID")
    
    project = await db["projects"].find_one({"_id": ObjectId(project_id)})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    from app.services.agents.specification_agent import generate_full_specification
    
    # Prepare project metadata for the agent
    project_metadata = {
        "project_name": project.get("name"),
        "project_type": project.get("project_type", "Web"),
        "description": project.get("description", ""),
        "objectives": project.get("objectives", ""),
        "target_audience": project.get("target_audience", ""),
        "features": project.get("features", ""),
        "constraints": project.get("constraints", ""),
        "budget": project.get("budget", "")
    }
    
    # 1. Generate Markdown content via Agent
    markdown_content = await generate_full_specification(project_metadata)
    
    # 2. Delete existing specifications for this project
    await db["specifications"].delete_many({"project_id": project_id})
    
    # 3. Save new specification
    new_spec = {
        "project_id": project_id,
        "project_title": project["name"],
        "project_summary": project["description"][:200],
        "markdown_content": markdown_content,
        "methodology": "SCRUM",
        "created_at": datetime.utcnow()
    }
    
    result = await db["specifications"].insert_one(new_spec)
    created_spec = await db["specifications"].find_one({"_id": result.inserted_id})
    created_spec["id"] = str(created_spec.pop("_id"))
    
    # 4. (Optional) Regenerate tasks based on this new spec
    try:
        await generate_and_assign_tasks(project_id, project["name"], markdown_content)
    except Exception as e:
        print(f"Error during task regeneration after auto-generation: {str(e)}")
        
    return created_spec

@router.get("/{spec_id}/docx")
async def download_specification_docx(spec_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    if not ObjectId.is_valid(spec_id):
        raise HTTPException(status_code=400, detail="Invalid specification ID")
    
    spec = await db["specifications"].find_one({"_id": ObjectId(spec_id)})
    if not spec:
        raise HTTPException(status_code=404, detail="Specification not found")
    
    # Generate DOCX
    doc = docx.Document()
    
    # Title
    doc.add_heading('Cahier des Charges', 0)
    
    p = doc.add_paragraph()
    p.add_run(f"Projet : {spec['project_title']}").bold = True
    
    # Summary
    doc.add_heading('Résumé exécutif', level=1)
    doc.add_paragraph(spec['project_summary'])
    
    # Main Content
    # We strip markdown tags for a simple clean docx
    content = spec['markdown_content']
    sections = re.split(r'#+\s+', content)
    
    for section in sections:
        if not section.strip(): continue
        lines = section.split('\n')
        header = lines[0].strip()
        body = '\n'.join(lines[1:]).strip()
        
        if header:
            doc.add_heading(header, level=1)
        if body:
            # Basic cleanup of markdown bold/italic
            clean_body = re.sub(r'(\*\*|__)(.*?)\1', r'\2', body)
            clean_body = re.sub(r'(\*|_)(.*?)\1', r'\2', clean_body)
            doc.add_paragraph(clean_body)

    # Save to buffer
    target = BytesIO()
    doc.save(target)
    target.seek(0)
    
    filename = f"specification_{spec['project_title'].replace(' ', '_')}.docx"
    
    return Response(
        content=target.getvalue(),
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={
            "Content-Disposition": f"attachment; filename={filename}"
        }
    )
