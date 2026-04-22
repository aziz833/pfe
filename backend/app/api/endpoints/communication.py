from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
from app.api.deps import get_current_user
from app.core.db import get_database
from app.models.message import MessageCreate, MessageResponse
from app.models.alert import AlertCreate
from bson import ObjectId
from datetime import datetime

router = APIRouter()

@router.get("/{project_id}/messages", response_model=List[MessageResponse])
async def list_project_messages(project_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    messages_cursor = db["messages"].find({"project_id": project_id}).sort("created_at", 1)
    messages = await messages_cursor.to_list(length=100)
    for m in messages:
        m["id"] = str(m.pop("_id"))
    return messages

@router.post("/messages", response_model=MessageResponse)
async def send_message(message_in: MessageCreate, current_user: dict = Depends(get_current_user)):
    db = get_database()
    msg_dict = message_in.model_dump()
    msg_dict["created_at"] = datetime.utcnow()
    
    result = await db["messages"].insert_one(msg_dict)
    msg_dict["id"] = str(result.inserted_id)
    
    return msg_dict

@router.post("/{project_id}/sos")
async def trigger_sos(project_id: str, task_id: str, reason: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    
    # Update task
    await db["tasks"].update_one(
        {"_id": ObjectId(task_id)},
        {"$set": {"sos_flag": True, "status": "BLOCKED", "blocked_reason": reason}}
    )
    
    # Notify Scrum Master (TEAM_LEAD) and Project Manager
    project = await db["projects"].find_one({"_id": ObjectId(project_id)})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
        
    targets = [project.get("lead_id")] # Team Lead / SM
    # Also add Project Manager
    pm = await db["users"].find_one({"role": "PROJECT_MANAGER"})
    if pm:
        targets.append(str(pm["_id"]))
        
    for target_id in targets:
        if not target_id: continue
        alert = {
            "user_id": target_id,
            "project_id": project_id,
            "task_id": task_id,
            "title": "🔴 SOS: BLOCAGE CRITIQUE",
            "message": f"{current_user['full_name']} a besoin d'aide sur une tǽche: {reason}",
            "urgency": "RED_CRITICAL",
            "is_read": False,
            "created_at": datetime.utcnow()
        }
        await db["alerts"].insert_one(alert)
        
    # Also post a system message in the project chat
    system_msg = {
        "project_id": project_id,
        "sender_id": "system",
        "sender_name": "Systme",
        "content": f"🚨 SOS dǸclenchǸ par {current_user['full_name']} : {reason}",
        "is_system": True,
        "created_at": datetime.utcnow()
    }
    await db["messages"].insert_one(system_msg)
    
    return {"status": "SOS Broadcasted"}
