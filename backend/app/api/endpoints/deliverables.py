from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from typing import List, Optional
from app.api import deps
from app.models.deliverable import DeliverableCreate, DeliverableInDB, DeliverableResponse
from app.core.db import db
from app.core.utils import save_upload_file
from bson import ObjectId
from datetime import datetime

router = APIRouter()

@router.post("/", response_model=DeliverableResponse)
async def create_deliverable(
    task_id: str = Form(...),
    project_id: str = Form(...),
    deliverable_type: str = Form("FILE"),
    links: Optional[str] = Form(None), # Comma separated links if multiple
    file: Optional[UploadFile] = File(None),
    current_user: dict = Depends(deps.get_current_user)
):
    # Verify task exists
    task = await db["tasks"].find_one({"_id": task_id})
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    deliverable_dict = {
        "task_id": task_id,
        "project_id": project_id,
        "submitter_id": str(current_user["_id"]),
        "deliverable_type": deliverable_type,
        "status": "PENDING_REVIEW",
        "submitted_at": datetime.utcnow(),
        "links": links.split(",") if links else []
    }

    if deliverable_type == "FILE" and file:
        file_path = await save_upload_file(file)
        deliverable_dict["file_name"] = file.filename
        deliverable_dict["file_path"] = file_path
    
    result = await db["deliverables"].insert_one(deliverable_dict)
    
    # Update task progress (simple logic: submitting a deliverable adds progress)
    await db["tasks"].update_one(
        {"_id": task_id},
        {"$inc": {"activity_count": 1}, "$set": {"status": "REVIEW"}}
    )

    deliverable_dict["_id"] = str(result.inserted_id)
    return deliverable_dict

@router.get("/{user_id}", response_model=List[DeliverableResponse])
async def get_user_deliverables(
    user_id: str,
    current_user: dict = Depends(deps.get_current_user)
):
    cursor = db["deliverables"].find({"submitter_id": user_id})
    deliverables = await cursor.to_list(length=100)
    for d in deliverables:
        d["_id"] = str(d["_id"])
    return deliverables

@router.patch("/{deliverable_id}/status")
async def update_deliverable_status(
    deliverable_id: str,
    status: str,
    feedback: Optional[str] = None,
    current_user: dict = Depends(deps.get_current_user)
):
    update_data = {"status": status}
    if feedback:
        update_data["feedback"] = feedback
    
    await db["deliverables"].update_one(
        {"_id": deliverable_id},
        {"$set": update_data}
    )
    return {"message": "Status updated"}
