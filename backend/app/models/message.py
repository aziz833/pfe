from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class MessageBase(BaseModel):
    project_id: str
    sender_id: str
    sender_name: str
    content: str
    attachments: List[str] = []
    is_system: bool = False # True for automated messages like 'Task Blocked'

class MessageCreate(MessageBase):
    pass

class MessageInDB(MessageBase):
    id: str = Field(alias="_id")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
class MessageResponse(MessageInDB):
    pass
