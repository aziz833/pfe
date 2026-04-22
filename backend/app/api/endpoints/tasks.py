from fastapi import APIRouter, Depends, HTTPException, status, WebSocket, WebSocketDisconnect
from app.core.db import get_database
from app.models.task import TaskCreate, TaskResponse, TaskInDB
from app.api.deps import get_current_user, check_manager_role
from app.core.websocket_manager import ws_manager
from bson import ObjectId
from typing import List, Optional
from app.services.activity_log import log_activity
from datetime import datetime

router = APIRouter()

@router.post("/", response_model=TaskResponse)
async def create_task(task: TaskCreate, current_user: dict = Depends(get_current_user)):
    db = get_database()
    task_dict = task.model_dump()
    
    # User requirement: Default is BACKLOG, BACKLOG -> TODO if assigned
    if task_dict.get("status") == "BACKLOG" and any(aid for aid in task_dict.get("assignee_ids", [])):
        task_dict["status"] = "TODO"

    result = await db["tasks"].insert_one(task_dict)
    
    created_task = await db["tasks"].find_one({"_id": result.inserted_id})
    created_task["_id"] = str(created_task["_id"])
    
    # Log activity
    await log_activity(db, "TASK_CREATED", created_task["_id"], created_task["title"], current_user, details=f"Project: {created_task['project_id']}")
    
    return created_task

@router.get("/project/{project_id}", response_model=List[TaskResponse])
async def list_tasks_by_project(project_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    # Added is_valid check for project_id
    if not ObjectId.is_valid(project_id):
        raise HTTPException(status_code=400, detail="Invalid project ID")
    tasks_cursor = db["tasks"].find({"project_id": project_id})
    tasks = await tasks_cursor.to_list(length=100)
    for t in tasks:
        t["_id"] = str(t["_id"])
    return tasks

@router.put("/{task_id}", response_model=TaskResponse)
async def update_task(task_id: str, task_update: dict, current_user: dict = Depends(get_current_user)):
    db = get_database()
    from datetime import datetime
    
    # Remove id if present in update
    task_update.pop("id", None)
    task_update.pop("_id", None)
    task_update["updated_at"] = datetime.utcnow()
    
    if not ObjectId.is_valid(task_id):
        raise HTTPException(status_code=400, detail="Invalid task ID")
        
    current_task = await db["tasks"].find_one({"_id": ObjectId(task_id)})
    if not current_task:
        raise HTTPException(status_code=404, detail="Task not found")
        
        
    if "attachments" in task_update and task_update["attachments"] != current_task.get("attachments", []):
        if str(current_user["_id"]) not in current_task.get("assignee_ids", []):
            raise HTTPException(status_code=403, detail="Vous ne pouvez pas ajouter de livrables à une tâche pour laquelle vous n'êtes pas assigné.")

    if current_user.get("role") != "PROJECT_MANAGER":
        if str(current_user["_id"]) not in current_task.get("assignee_ids", []):
            raise HTTPException(status_code=403, detail="Not authorized to modify this task")
        allowed_keys = {"attachments", "status"}
        for k in list(task_update.keys()):
            if k not in allowed_keys:
                task_update.pop(k, None)
        
    result = await db["tasks"].update_one(
        {"_id": ObjectId(task_id)},
        {"$set": task_update}
    )
    
    updated_task = await db["tasks"].find_one({"_id": ObjectId(task_id)})
    updated_task["_id"] = str(updated_task["_id"])
    
    # Log activity if assignees changed
    if "assignee_ids" in task_update:
        # User requirement: BACKLOG -> TODO if assigned
        current_task = await db["tasks"].find_one({"_id": ObjectId(task_id)})
        if current_task and current_task.get("status") == "BACKLOG" and any(aid for aid in task_update.get("assignee_ids", [])):
            await db["tasks"].update_one({"_id": ObjectId(task_id)}, {"$set": {"status": "TODO"}})
            updated_task["status"] = "TODO"
            
        await log_activity(db, "TASK_ASSIGNED", updated_task["_id"], updated_task["title"], current_user, details="Assignees updated")
        
    if "attachments" in task_update:
        current_task = await db["tasks"].find_one({"_id": ObjectId(task_id)})
        current_attachments = current_task.get("attachments", []) if current_task else []
        new_attachments = task_update.get("attachments", [])
        if len(new_attachments) > len(current_attachments) and updated_task.get("status") != "REVIEW":
            # Auto-trigger review when new attachments are added
            updated_task = await handle_task_review(db, task_id, new_attachments, current_user)
            
    if "assignee_ids" not in task_update and "attachments" not in task_update:
        await log_activity(db, "TASK_UPDATED", updated_task["_id"], updated_task["title"], current_user)
        
    return updated_task

@router.delete("/{task_id}")
async def delete_task(task_id: str, current_user: dict = Depends(check_manager_role)):
    db = get_database()
    if not ObjectId.is_valid(task_id):
        raise HTTPException(status_code=400, detail="Invalid task ID")
    result = await db["tasks"].delete_one({"_id": ObjectId(task_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": "Task deleted successfully"}

@router.patch("/{task_id}/status")
async def update_task_status(task_id: str, new_status: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    from datetime import datetime
    if not ObjectId.is_valid(task_id):
        raise HTTPException(status_code=400, detail="Invalid task ID")
        
    current_task = await db["tasks"].find_one({"_id": ObjectId(task_id)})
    if not current_task:
        raise HTTPException(status_code=404, detail="Task not found")
        
    if current_user.get("role") not in ["PROJECT_MANAGER", "PRODUCT_OWNER", "TEAM_LEAD"]:
        if str(current_user["_id"]) not in current_task.get("assignee_ids", []):
            raise HTTPException(status_code=403, detail="Not authorized to modify this task")
        
        # Members can move tasks from TODO to IN_PROGRESS, or to BLOCKED
        if current_task.get("status") == "TODO" and new_status == "IN_PROGRESS":
            pass 
        elif new_status == "BLOCKED":
            pass
        else:
            raise HTTPException(status_code=403, detail="Vous ne pouvez que dǸmarrer une tǽche ou la bloquer.")
            
    update_fields = {"status": new_status, "updated_at": datetime.utcnow()}
    if new_status != "BLOCKED":
        update_fields["sos_flag"] = False
        update_fields["blocked_reason"] = ""
        
    result = await db["tasks"].update_one(
        {"_id": ObjectId(task_id)},
        {"$set": update_fields}
    )
    return {"message": "Status updated successfully", "new_status": new_status}

@router.get("/me/all", response_model=List[TaskResponse])
async def list_my_tasks(current_user: dict = Depends(get_current_user)):
    db = get_database()
    user_id_str = str(current_user["_id"])
    tasks_cursor = db["tasks"].find({"assignee_ids": user_id_str})
    tasks = await tasks_cursor.to_list(length=1000)
    for t in tasks:
        t["_id"] = str(t["_id"])
    return tasks

async def handle_task_review(db, task_id, attachments, current_user):
    """Helper to run AI review and update task status."""
    task = await db["tasks"].find_one({"_id": ObjectId(task_id)})
    if not task:
        return None
        
    await db["tasks"].update_one({"_id": ObjectId(task_id)}, {"$set": {"status": "REVIEW"}})
    task["status"] = "REVIEW"
    await log_activity(db, "TASK_REVIEW", str(task["_id"]), task["title"], current_user, details="Deliverable added, ready for review")
    
    # --- REVIEW AGENT LOGIC ---
    from app.services.agents.review_agent import review_node
    state = {
        "task_description": task.get("description", ""),
        "deliverables": str(attachments)
    }
    review_result = await review_node(state)
    
    decision = review_result["decision"]
    feedback = review_result["feedback"]
    
    if decision == "VALID":
        await db["tasks"].update_one({"_id": ObjectId(task_id)}, {"$set": {"status": "DONE", "review_feedback": feedback, "updated_at": datetime.utcnow()}})
        task["status"] = "DONE"
        task["review_feedback"] = feedback
        await log_activity(db, "TASK_UPDATED", str(task["_id"]), task["title"], current_user, details=f"Review passed: {feedback}")
    else:
        await db["tasks"].update_one({"_id": ObjectId(task_id)}, {"$set": {"status": "IN_PROGRESS", "review_feedback": feedback, "updated_at": datetime.utcnow()}})
        task["status"] = "IN_PROGRESS"
        task["review_feedback"] = feedback
        await log_activity(db, "TASK_UPDATED", str(task["_id"]), task["title"], current_user, details=f"Review failed: {feedback}")
    
    task["_id"] = str(task["_id"])
    return task

@router.post("/{task_id}/ai-review", response_model=TaskResponse)
async def trigger_manual_ai_review(task_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    if not ObjectId.is_valid(task_id):
        raise HTTPException(status_code=400, detail="Invalid task ID")
        
    task = await db["tasks"].find_one({"_id": ObjectId(task_id)})
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
        
    # Standardize transition: Manual review is for tasks in REVIEW or IN_PROGRESS with deliverables
    attachments = task.get("attachments", [])
    if not attachments:
        raise HTTPException(status_code= status.HTTP_400_BAD_REQUEST, detail="No deliverables found to review")
        
    updated_task = await handle_task_review(db, task_id, attachments, current_user)
    return updated_task

@router.get("/me/daily", response_model=List[TaskResponse])
async def list_my_daily_tasks(current_user: dict = Depends(get_current_user)):
    db = get_database()
    user_id_str = str(current_user["_id"])
    # Tasks assigned to me that are NOT DONE
    tasks_cursor = db["tasks"].find({
        "assignee_ids": user_id_str,
        "status": {"$ne": "DONE"}
    })
    tasks = await tasks_cursor.to_list(length=100)
    for t in tasks:
        t["_id"] = str(t["_id"])
    return tasks

@router.get("/global/blocked", response_model=List[TaskResponse])
async def list_all_blocked_tasks(current_user: dict = Depends(get_current_user)):
    # Only Managers and Scrum Masters should see the global list of blocked tasks
    if current_user.get("role") not in ["PROJECT_MANAGER", "PRODUCT_OWNER", "TEAM_LEAD"]:
         raise HTTPException(status_code=403, detail="Accs rǸservǸ aux responsables.")
         
    db = get_database()
    tasks_cursor = db["tasks"].find({"status": "BLOCKED"})
    tasks = await tasks_cursor.to_list(length=100)
    for t in tasks:
        t["_id"] = str(t["_id"])
    return tasks


# ──────────────────────────────────────────────────────────────────
# 📊  PATCH /tasks/{task_id}/progress — Auto progress calculation
# ──────────────────────────────────────────────────────────────────
@router.patch("/{task_id}/progress")
async def update_task_progress(
    task_id: str,
    sub_tasks: Optional[List[dict]] = None,
    progress: Optional[float] = None,
    current_user: dict = Depends(get_current_user)
):
    db = get_database()
    if not ObjectId.is_valid(task_id):
        raise HTTPException(status_code=400, detail="Invalid task ID")
    task = await db["tasks"].find_one({"_id": ObjectId(task_id)})
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    update_fields: dict = {"updated_at": datetime.utcnow()}

    if sub_tasks is not None:
        update_fields["sub_tasks"] = sub_tasks
        total = len(sub_tasks)
        if total > 0:
            done = sum(1 for st in sub_tasks if st.get("completed"))
            update_fields["progress"] = round((done / total) * 100, 1)
        else:
            update_fields["progress"] = 0.0
    elif progress is not None:
        update_fields["progress"] = max(0.0, min(100.0, progress))

    update_fields["activity_count"] = task.get("activity_count", 0) + 1

    await db["tasks"].update_one({"_id": ObjectId(task_id)}, {"$set": update_fields})

    # Broadcast live update via WebSocket
    await ws_manager.broadcast(
        project_id=task["project_id"],
        event_type="PROGRESS_UPDATE",
        data={"task_id": task_id, "progress": update_fields.get("progress", task.get("progress", 0))}
    )
    return {"message": "Progress updated", "progress": update_fields.get("progress")}


# ──────────────────────────────────────────────────────────────────
# 📋  GET /team-leader/dashboard — Enriched Team Leader view
# ──────────────────────────────────────────────────────────────────
@router.get("/team-leader/dashboard")
async def team_leader_dashboard(current_user: dict = Depends(get_current_user)):
    if current_user.get("role") not in ["PROJECT_MANAGER", "PRODUCT_OWNER", "TEAM_LEAD"]:
        raise HTTPException(status_code=403, detail="Accès réservé aux responsables d'équipe.")

    db = get_database()
    tasks_cursor = db["tasks"].find({})
    tasks = await tasks_cursor.to_list(length=500)

    now = datetime.utcnow()
    enriched = []
    for t in tasks:
        t["_id"] = str(t["_id"])
        deadline = t.get("deadline")
        days_left = None
        issue_type = None

        if deadline:
            if isinstance(deadline, str):
                try:
                    deadline = datetime.fromisoformat(deadline)
                except Exception:
                    deadline = None
            if deadline:
                days_left = (deadline - now).days

        if t["status"] == "BLOCKED":
            issue_type = "BLOCKED"
        elif days_left is not None and days_left < 0 and t["status"] != "DONE":
            issue_type = "DELAYED"
        elif days_left is not None and days_left <= 2 and t["status"] not in ["DONE", "REVIEW"]:
            issue_type = "AT_RISK"
        elif t.get("activity_count", 0) == 0 and t["status"] == "IN_PROGRESS":
            issue_type = "STAGNANT"

        enriched.append({**t, "days_left": days_left, "issue_type": issue_type})

    return {
        "tasks": enriched,
        "summary": {
            "total": len(enriched),
            "done": sum(1 for t in enriched if t["status"] == "DONE"),
            "blocked": sum(1 for t in enriched if t["status"] == "BLOCKED"),
            "at_risk": sum(1 for t in enriched if t.get("issue_type") in ["DELAYED", "AT_RISK"]),
            "in_progress": sum(1 for t in enriched if t["status"] == "IN_PROGRESS"),
        }
    }


# ──────────────────────────────────────────────────────────────────
# 📡  WebSocket /tasks/ws/{project_id} — Real-time channel
# ──────────────────────────────────────────────────────────────────
@router.websocket("/ws/{project_id}")
async def task_websocket(websocket: WebSocket, project_id: str):
    await ws_manager.connect(websocket, project_id)
    try:
        while True:
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket, project_id)
