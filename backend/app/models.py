from pydantic import BaseModel
from typing import Optional

class Message(BaseModel):
    message: str

class ItemBase(BaseModel):
    name: str
    description: str

class ItemCreate(ItemBase):
    pass

class ItemUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None

class Item(ItemBase):
    id: int
    
    class Config:
        from_attributes = True

class ApiResponse(BaseModel):
    status: str
    message: str
    data: Optional[dict] = None
