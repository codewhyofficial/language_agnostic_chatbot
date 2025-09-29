from pydantic import BaseModel, Field, EmailStr, field_validator, ConfigDict
from typing import Optional, List, Dict, Any, Union, Annotated
from datetime import datetime
from enum import Enum
from bson import ObjectId
import uuid

# Simple approach - use str for ObjectId fields
PyObjectId = str

# Enums
class UserRole(str, Enum):
    USER = "user"
    STUDENT = "student"
    ADMIN = "admin"

class Language(str, Enum):
    EN = "en"
    HI = "hi"
    MRW = "mrw"
    MEW = "mew"
    SHK = "shk"

class Priority(str, Enum):
    HIGH = "high"
    NORMAL = "normal"
    LOW = "low"

class SlotStatus(str, Enum):
    BOOKED = "booked"
    CANCELLED = "cancelled"
    COMPLETED = "completed"

class MessageSender(str, Enum):
    USER = "user"
    ASSISTANT = "assistant"
    SYSTEM = "system"
    ADMIN = "admin"

class SourceType(str, Enum):
    PDF = "pdf"
    FAQ = "faq"
    CIRCULAR = "circular"

class AttachmentType(str, Enum):
    PDF = "pdf"
    LINK = "link"

# MongoDB Document Models
class User(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    email: EmailStr
    password_hash: str
    role: UserRole = UserRole.USER
    name: str
    phone: Optional[str] = None
    department: Optional[str] = None
    course: Optional[str] = None
    semester: Optional[str] = None
    preferred_language: Language = Language.EN
    profile_context: Dict[str, Any] = Field(default_factory=dict)
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    last_active_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True
    )

class Attachment(BaseModel):
    type: AttachmentType
    url: str
    title: str

class Notice(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    title: str
    body: str
    attachments: List[Attachment] = Field(default_factory=list)
    published_at: datetime = Field(default_factory=datetime.utcnow)
    expires_at: Optional[datetime] = None
    priority: Priority = Priority.NORMAL
    languages: List[Language] = Field(default_factory=list)
    tags: List[str] = Field(default_factory=list)
    created_by: PyObjectId
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True
    )

class Deadline(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    title: str
    description: str
    due_date: datetime
    visible_to: List[str] = ["all"]  # ["all"] or ["dept:CS","year:3"]
    priority: Priority = Priority.NORMAL
    created_by: PyObjectId
    created_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True
    )

class Chunk(BaseModel):
    chunk_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    text: str
    page: int = 1
    start: int = 0
    end: int = 0

class FAQ(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    title: str
    content: str
    source_type: SourceType
    source_url: Optional[str] = None
    language: Language
    chunks: List[Chunk] = Field(default_factory=list)
    tags: List[str] = Field(default_factory=list)  # Categories
    expires_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True
    )

class Embedding(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    doc_id: PyObjectId
    chunk_id: str
    text: str
    vector: List[float]
    language: Language
    page: int = 1
    created_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True
    )

class Source(BaseModel):
    doc_id: PyObjectId
    chunk_id: str
    title: str

class MessageMeta(BaseModel):
    confidence: Optional[float] = None
    sources: List[Source] = Field(default_factory=list)

class ChatMessage(BaseModel):
    sender: MessageSender
    text: str
    language: Language
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    meta: Optional[MessageMeta] = None

class Feedback(BaseModel):
    rating: int = Field(ge=1, le=5)
    comments: Optional[str] = None

class ChatLog(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    user_id: PyObjectId
    session_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    messages: List[ChatMessage] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    resolved: bool = False
    feedback: Optional[Feedback] = None

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True
    )

class Slot(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    user_id: PyObjectId
    staff_id: PyObjectId
    start: datetime
    end: datetime
    status: SlotStatus = SlotStatus.BOOKED
    reason: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True
    )
