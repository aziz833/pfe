from fastapi import APIRouter, Depends
from typing import List, Dict
from app.api.deps import get_current_user
from app.core.db import get_database
from bson import ObjectId

router = APIRouter()

@router.get("/me")
async def get_my_stats(current_user: dict = Depends(get_current_user)):
    db = get_database()
    user_id = str(current_user["_id"])
    
    # Simple count of tasks by status
    pipeline = [
        {"$match": {"assignee_ids": user_id}},
        {"$group": {"_id": "$status", "count": {"$sum": 1}}}
    ]
    cursor = db["tasks"].aggregate(pipeline)
    results = await cursor.to_list(length=10)
    
    stats = {r["_id"]: r["count"] for r in results}
    
    return {
        "completed": stats.get("DONE", 0),
        "in_progress": stats.get("IN_PROGRESS", 0),
        "todo": stats.get("TODO", 0),
        "blocked": stats.get("BLOCKED", 0),
        "efficiency": "85%" # Calculated based on story points vs time in real app
    }

@router.get("/team")
async def get_team_stats(current_user: dict = Depends(get_current_user)):
    db = get_database()
    
    pipeline = [
        {"$group": {"_id": "$status", "count": {"$sum": 1}}}
    ]
    cursor = db["tasks"].aggregate(pipeline)
    results = await cursor.to_list(length=10)
    
    status_counts = {r["_id"]: r["count"] for r in results}
    
    # Get active members count
    members_count = await db["users"].count_documents({})
    
    return {
        "total_tasks": sum(status_counts.values()),
        "status_distribution": status_counts,
        "active_members": members_count,
        "team_velocity": 12.5 # Project average story points per week
    }
