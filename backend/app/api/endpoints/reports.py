from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from app.api.deps import get_current_user
from app.core.db import get_database
from app.services.pdf_generator import generate_project_report
from bson import ObjectId
import io

router = APIRouter()

@router.get("/{project_id}/export")
async def export_advanced_report(project_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    if not ObjectId.is_valid(project_id):
        raise HTTPException(status_code=400, detail="Invalid project ID")
        
    project = await db["projects"].find_one({"_id": ObjectId(project_id)})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
        
    tasks_cursor = db["tasks"].find({"project_id": project_id})
    tasks = await tasks_cursor.to_list(length=1000)
    
    # Calculate stats for the report
    stats = {}
    for t in tasks:
        status = t.get("status", "BACKLOG")
        stats[status] = stats.get(status, 0) + 1
        
    pdf_bytes = generate_project_report(project, tasks, stats)
    
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=Rapport_Agile_{project_id}.pdf"}
    )
