from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class DeliverableBase(BaseModel):
    task_id: str
    project_id: str
    submitter_id: str
    file_name: Optional[str] = None
    file_path: Optional[str] = None
    links: List[str] = [] # GitHub, Drive, repo links
    deliverable_type: str = "FILE" # FILE or LINK
    status: str = "PENDING_REVIEW" # PENDING_REVIEW, APPROVED, REJECTED
    feedback: Optional[str] = None

class DeliverableCreate(DeliverableBase):
    pass

class DeliverableInDB(DeliverableBase):
    id: str = Field(alias="_id")
    submitted_at: datetime = Field(default_factory=datetime.utcnow)
    
class DeliverableResponse(DeliverableInDB):
    pass
