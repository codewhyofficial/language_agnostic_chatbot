from fastapi import APIRouter, HTTPException, status, Depends, Query, File, UploadFile, Form
from typing import Optional, List
from datetime import datetime
import uuid
import PyPDF2
import io
from ..schemas import (
    NoticeCreate, NoticeUpdate, NoticeResponse, NoticesListResponse,
    DeadlineCreate, DeadlineUpdate, DeadlineResponse, DeadlinesListResponse,
    FAQIngestRequest, FAQResponse, FAQListResponse, ApiResponse,
    AnalyticsSummary, ChatLogsResponse, ChatAnalyticsFilter
)
from ..models import User, UserRole, Notice, Deadline, FAQ, Language, SourceType, Priority
from ..auth import get_admin_user, RoleChecker
from ..database import get_database
from ..llm_service import llm_service
from bson import ObjectId

router = APIRouter(prefix="/api/v1/admin", tags=["Admin"])

# Admin-only dependency
admin_required = RoleChecker([UserRole.ADMIN])

# ==================== NOTICES ====================

@router.post("/notices", response_model=NoticeResponse)
async def create_notice(
    notice: NoticeCreate,
    current_user: User = Depends(admin_required)
):
    """Create a new notice"""
    db = await get_database()
    
    # Create notice document
    notice_doc = {
        "title": notice.title,
        "body": notice.body,
        "attachments": [att.dict() for att in notice.attachments],
        "published_at": datetime.utcnow(),
        "expires_at": notice.expires_at,
        "priority": notice.priority,
        "languages": [lang.value for lang in notice.languages],
        "tags": notice.tags,
        "created_by": ObjectId(current_user.id),
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    # Insert notice
    result = await db.notices.insert_one(notice_doc)
    notice_doc["_id"] = result.inserted_id
    
    # Return response
    return NoticeResponse(
        id=str(result.inserted_id),
        title=notice.title,
        body=notice.body,
        attachments=notice.attachments,
        published_at=notice_doc["published_at"],
        expires_at=notice.expires_at,
        priority=notice.priority,
        languages=notice.languages,
        tags=notice.tags,
        created_by=str(current_user.id),
        created_at=notice_doc["created_at"],
        updated_at=notice_doc["updated_at"]
    )

@router.put("/notices/{notice_id}", response_model=NoticeResponse)
async def update_notice(
    notice_id: str,
    notice_update: NoticeUpdate,
    current_user: User = Depends(admin_required)
):
    """Update a notice"""
    db = await get_database()
    
    # Check if notice exists
    existing_notice = await db.notices.find_one({"_id": ObjectId(notice_id)})
    if not existing_notice:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notice not found"
        )
    
    # Prepare update data
    update_data = {"updated_at": datetime.utcnow()}
    
    if notice_update.title is not None:
        update_data["title"] = notice_update.title
    if notice_update.body is not None:
        update_data["body"] = notice_update.body
    if notice_update.attachments is not None:
        update_data["attachments"] = [att.dict() for att in notice_update.attachments]
    if notice_update.expires_at is not None:
        update_data["expires_at"] = notice_update.expires_at
    if notice_update.priority is not None:
        update_data["priority"] = notice_update.priority
    if notice_update.languages is not None:
        update_data["languages"] = [lang.value for lang in notice_update.languages]
    if notice_update.tags is not None:
        update_data["tags"] = notice_update.tags
    
    # Update notice
    await db.notices.update_one(
        {"_id": ObjectId(notice_id)},
        {"$set": update_data}
    )
    
    # Get updated notice
    updated_notice = await db.notices.find_one({"_id": ObjectId(notice_id)})
    
    return NoticeResponse(
        id=str(updated_notice["_id"]),
        title=updated_notice["title"],
        body=updated_notice["body"],
        attachments=updated_notice["attachments"],
        published_at=updated_notice["published_at"],
        expires_at=updated_notice.get("expires_at"),
        priority=Priority(updated_notice["priority"]),
        languages=[Language(lang) for lang in updated_notice["languages"]],
        tags=updated_notice["tags"],
        created_by=str(updated_notice["created_by"]),
        created_at=updated_notice["created_at"],
        updated_at=updated_notice["updated_at"]
    )

@router.delete("/notices/{notice_id}", response_model=ApiResponse)
async def delete_notice(
    notice_id: str,
    current_user: User = Depends(admin_required)
):
    """Delete a notice"""
    db = await get_database()
    
    # Delete notice
    result = await db.notices.delete_one({"_id": ObjectId(notice_id)})
    
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notice not found"
        )
    
    return ApiResponse(
        status="success",
        message="Notice deleted successfully"
    )

# ==================== DEADLINES ====================

@router.post("/deadlines", response_model=DeadlineResponse)
async def create_deadline(
    deadline: DeadlineCreate,
    current_user: User = Depends(admin_required)
):
    """Create a new deadline"""
    db = await get_database()
    
    # Create deadline document
    deadline_doc = {
        "title": deadline.title,
        "description": deadline.description,
        "due_date": deadline.due_date,
        "visible_to": deadline.visible_to,
        "priority": deadline.priority,
        "created_by": ObjectId(current_user.id),
        "created_at": datetime.utcnow()
    }
    
    # Insert deadline
    result = await db.deadlines.insert_one(deadline_doc)
    
    return DeadlineResponse(
        id=str(result.inserted_id),
        title=deadline.title,
        description=deadline.description,
        due_date=deadline.due_date,
        visible_to=deadline.visible_to,
        priority=deadline.priority,
        created_by=str(current_user.id),
        created_at=deadline_doc["created_at"]
    )

@router.put("/deadlines/{deadline_id}", response_model=DeadlineResponse)
async def update_deadline(
    deadline_id: str,
    deadline_update: DeadlineUpdate,
    current_user: User = Depends(admin_required)
):
    """Update a deadline"""
    db = await get_database()
    
    # Check if deadline exists
    existing_deadline = await db.deadlines.find_one({"_id": ObjectId(deadline_id)})
    if not existing_deadline:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Deadline not found"
        )
    
    # Prepare update data
    update_data = {}
    
    if deadline_update.title is not None:
        update_data["title"] = deadline_update.title
    if deadline_update.description is not None:
        update_data["description"] = deadline_update.description
    if deadline_update.due_date is not None:
        update_data["due_date"] = deadline_update.due_date
    if deadline_update.visible_to is not None:
        update_data["visible_to"] = deadline_update.visible_to
    if deadline_update.priority is not None:
        update_data["priority"] = deadline_update.priority
    
    # Update deadline
    await db.deadlines.update_one(
        {"_id": ObjectId(deadline_id)},
        {"$set": update_data}
    )
    
    # Get updated deadline
    updated_deadline = await db.deadlines.find_one({"_id": ObjectId(deadline_id)})
    
    return DeadlineResponse(
        id=str(updated_deadline["_id"]),
        title=updated_deadline["title"],
        description=updated_deadline["description"],
        due_date=updated_deadline["due_date"],
        visible_to=updated_deadline["visible_to"],
        priority=Priority(updated_deadline["priority"]),
        created_by=str(updated_deadline["created_by"]),
        created_at=updated_deadline["created_at"]
    )

@router.delete("/deadlines/{deadline_id}", response_model=ApiResponse)
async def delete_deadline(
    deadline_id: str,
    current_user: User = Depends(admin_required)
):
    """Delete a deadline"""
    db = await get_database()
    
    # Delete deadline
    result = await db.deadlines.delete_one({"_id": ObjectId(deadline_id)})
    
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Deadline not found"
        )
    
    return ApiResponse(
        status="success",
        message="Deadline deleted successfully"
    )

# ==================== FAQ INGESTION ====================

@router.post("/faqs/ingest", response_model=ApiResponse)
async def ingest_document(
    file: UploadFile = File(...),
    title: str = Form(...),
    language: Language = Form(...),
    source_type: SourceType = Form(...),
    tags: str = Form(""),
    current_user: User = Depends(admin_required)
):
    """Ingest a document (PDF/text) and create embeddings"""
    
    # Validate file type
    allowed_types = ["application/pdf", "text/plain", "application/msword"]
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file type. Only PDF, TXT, and DOC files are allowed."
        )
    
    try:
        # Read file content
        file_content = await file.read()
        
        # Extract text based on file type
        if file.content_type == "application/pdf":
            text_content = extract_pdf_text(file_content)
        else:
            text_content = file_content.decode("utf-8")
        
        if not text_content.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Could not extract text from the file"
            )
        
        # Parse tags
        tag_list = [tag.strip() for tag in tags.split(",") if tag.strip()]
        
        # Ingest document through LLM service
        doc_id = await llm_service.ingest_document(
            title=title,
            content=text_content,
            language=language,
            source_type=source_type.value,
            source_url=None
        )
        
        return ApiResponse(
            status="success",
            message="Document ingested successfully",
            data={"document_id": doc_id, "chunks_created": len(text_content) // 500}
        )
        
    except Exception as e:
        print(f"Error ingesting document: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to ingest document"
        )

def extract_pdf_text(file_content: bytes) -> str:
    """Extract text from PDF file content"""
    try:
        pdf_file = io.BytesIO(file_content)
        pdf_reader = PyPDF2.PdfReader(pdf_file)
        
        text_content = ""
        for page in pdf_reader.pages:
            text_content += page.extract_text() + "\n"
        
        return text_content.strip()
    except Exception as e:
        print(f"Error extracting PDF text: {e}")
        return ""

@router.get("/faqs", response_model=FAQListResponse)
async def list_faqs(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    language: Optional[Language] = Query(None),
    source_type: Optional[SourceType] = Query(None),
    current_user: User = Depends(admin_required)
):
    """List all FAQs with pagination"""
    db = await get_database()
    
    # Build filter
    filter_dict = {}
    if language:
        filter_dict["language"] = language.value
    if source_type:
        filter_dict["source_type"] = source_type.value
    
    # Calculate skip
    skip = (page - 1) * per_page
    
    # Get total count
    total = await db.faqs.count_documents(filter_dict)
    
    # Get FAQs
    faqs_cursor = db.faqs.find(filter_dict).sort("created_at", -1).skip(skip).limit(per_page)
    
    faqs = []
    async for faq_data in faqs_cursor:
        faqs.append(FAQResponse(
            id=str(faq_data["_id"]),
            title=faq_data["title"],
            content=faq_data["content"],
            source_type=SourceType(faq_data["source_type"]),
            source_url=faq_data.get("source_url"),
            language=Language(faq_data["language"]),
            created_at=faq_data["created_at"]
        ))
    
    return FAQListResponse(
        faqs=faqs,
        total=total,
        page=page,
        per_page=per_page
    )

@router.delete("/faqs/{faq_id}", response_model=ApiResponse)
async def delete_faq(
    faq_id: str,
    current_user: User = Depends(admin_required)
):
    """Delete a FAQ and its embeddings"""
    db = await get_database()
    
    # Delete FAQ
    faq_result = await db.faqs.delete_one({"_id": ObjectId(faq_id)})
    
    if faq_result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="FAQ not found"
        )
    
    # Delete associated embeddings
    await db.embeddings.delete_many({"doc_id": ObjectId(faq_id)})
    
    return ApiResponse(
        status="success",
        message="FAQ and embeddings deleted successfully"
    )
