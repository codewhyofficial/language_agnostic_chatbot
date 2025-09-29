from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime
from .models import UserRole, Language, Priority, SlotStatus, AttachmentType, SourceType

# Base response model
class ApiResponse(BaseModel):
    status: str = "success"
    message: str
    data: Optional[Dict[str, Any]] = None

# Authentication Schemas
class UserRegister(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=100)
    # Note: role is not included in registration for security
    # All new users are automatically assigned 'user' role
    department: Optional[str] = None
    course: Optional[str] = None
    semester: Optional[str] = None
    preferred_language: Language = Language.EN
    phone: Optional[str] = None
    profile_context: Optional[Dict[str, Any]] = {}

class UserProfileUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=100)
    department: Optional[str] = None
    course: Optional[str] = None
    semester: Optional[str] = None
    preferred_language: Optional[Language] = None
    phone: Optional[str] = None
    profile_context: Optional[Dict[str, Any]] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserProfile(BaseModel):
    id: str
    name: str
    email: str
    role: UserRole
    department: Optional[str] = None
    course: Optional[str] = None
    semester: Optional[str] = None
    preferred_language: Language = Language.EN
    phone: Optional[str] = None
    profile_context: Dict[str, Any] = {}
    created_at: datetime
    last_active_at: datetime

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    user: UserProfile

class RefreshTokenRequest(BaseModel):
    refresh_token: str

# Chat Schemas
class ChatSendRequest(BaseModel):
    session_id: Optional[str] = None
    text: str = Field(..., min_length=1, max_length=1000)
    language: Language
    user_context: Optional[Dict[str, Any]] = {}

class SourceInfo(BaseModel):
    title: str
    url: Optional[str] = None
    excerpt: str
    page: Optional[int] = None

class BookSlotOption(BaseModel):
    staff_id: str
    staff_name: str
    available_slots: List[str]  # ISO datetime strings

class ChatResponse(BaseModel):
    assistant_text: str
    language: Language
    confidence: float
    sources: List[SourceInfo] = []
    session_id: str
    message_id: str
    fallback_required: bool = False
    book_slot_options: Optional[List[BookSlotOption]] = None

class ChatMessageResponse(BaseModel):
    sender: str  # user, assistant, system, admin
    text: str
    language: Language
    timestamp: datetime
    confidence: Optional[float] = None
    sources: List[SourceInfo] = []

class ChatSessionResponse(BaseModel):
    session_id: str
    messages: List[ChatMessageResponse]
    created_at: datetime
    resolved: bool = False

class ChatHistoryResponse(BaseModel):
    sessions: List[ChatSessionResponse]
    total: int
    page: int
    per_page: int

class ChatFeedbackRequest(BaseModel):
    session_id: str
    message_id: Optional[str] = None
    rating: int = Field(..., ge=1, le=5)
    comments: Optional[str] = None

# Notice Schemas
class AttachmentRequest(BaseModel):
    type: AttachmentType
    url: str
    title: str

class NoticeCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    body: str = Field(..., min_length=1)
    attachments: List[AttachmentRequest] = []
    expires_at: Optional[datetime] = None
    priority: Priority = Priority.NORMAL
    languages: List[Language] = []
    tags: List[str] = []

class NoticeUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    body: Optional[str] = Field(None, min_length=1)
    attachments: Optional[List[AttachmentRequest]] = None
    expires_at: Optional[datetime] = None
    priority: Optional[Priority] = None
    languages: Optional[List[Language]] = None
    tags: Optional[List[str]] = None

class NoticeResponse(BaseModel):
    id: str
    title: str
    body: str
    attachments: List[AttachmentRequest] = []
    published_at: datetime
    expires_at: Optional[datetime] = None
    priority: Priority
    languages: List[Language]
    tags: List[str]
    created_by: str
    created_at: datetime
    updated_at: datetime

class NoticesListResponse(BaseModel):
    notices: List[NoticeResponse]
    total: int
    page: int
    per_page: int

# Deadline Schemas
class DeadlineCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., min_length=1)
    due_date: datetime
    visible_to: List[str] = ["all"]
    priority: Priority = Priority.NORMAL

class DeadlineUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, min_length=1)
    due_date: Optional[datetime] = None
    visible_to: Optional[List[str]] = None
    priority: Optional[Priority] = None

class DeadlineResponse(BaseModel):
    id: str
    title: str
    description: str
    due_date: datetime
    visible_to: List[str]
    priority: Priority
    created_by: str
    created_at: datetime

class DeadlinesListResponse(BaseModel):
    deadlines: List[DeadlineResponse]
    total: int

# FAQ/Ingestion Schemas
class FAQIngestRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    language: Language
    source_type: SourceType
    tags: List[str] = []
    source_url: Optional[str] = None
    expires_at: Optional[datetime] = None

class FAQUpdateRequest(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    source_type: Optional[SourceType] = None
    source_url: Optional[str] = None
    language: Optional[Language] = None
    tags: Optional[List[str]] = None
    expires_at: Optional[datetime] = None

class FAQResponse(BaseModel):
    id: str
    title: str
    content: str
    source_type: SourceType
    source_url: Optional[str] = None
    language: Language
    tags: List[str] = []
    expires_at: Optional[datetime] = None
    created_at: datetime

class FAQListResponse(BaseModel):
    faqs: List[FAQResponse]
    total: int
    page: int
    per_page: int

# Slot Booking Schemas
class SlotBookRequest(BaseModel):
    staff_id: str
    start: datetime
    end: datetime
    reason: str = Field(..., min_length=1, max_length=500)

class SlotResponse(BaseModel):
    id: str
    user_id: str
    staff_id: str
    start: datetime
    end: datetime
    status: SlotStatus
    reason: str
    created_at: datetime

class UserSlotsResponse(BaseModel):
    slots: List[SlotResponse]
    total: int

class StaffScheduleResponse(BaseModel):
    staff_id: str
    staff_name: str
    date: str
    slots: List[SlotResponse]
    available_slots: List[str]  # Available time slots as ISO strings

# Analytics Schemas
class AnalyticsSummary(BaseModel):
    total_chats: int
    total_users: int
    fallback_rate: float
    avg_confidence: float
    top_queries: List[Dict[str, Any]]
    daily_stats: List[Dict[str, Any]]

class ChatAnalyticsFilter(BaseModel):
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    min_confidence: Optional[float] = None
    max_confidence: Optional[float] = None
    user_id: Optional[str] = None
    language: Optional[Language] = None

class ChatLogResponse(BaseModel):
    id: str
    user_id: str
    session_id: str
    message_count: int
    created_at: datetime
    resolved: bool
    avg_confidence: Optional[float] = None
    languages: List[Language]

class ChatLogsResponse(BaseModel):
    chat_logs: List[ChatLogResponse]
    total: int
    page: int
    per_page: int

# Generic List Response
class ListResponse(BaseModel):
    items: List[Any]
    total: int
    page: int = 1
    per_page: int = 20
    has_next: bool = False
    has_prev: bool = False
