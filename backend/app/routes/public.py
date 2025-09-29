from fastapi import APIRouter, HTTPException, status, Depends, Query
from typing import Optional, List
from datetime import datetime, timedelta
from ..schemas import (
    NoticesListResponse, NoticeResponse, DeadlinesListResponse, 
    DeadlineResponse
)
from ..models import User, Language, Priority
from ..auth import get_current_active_user
from ..utils import convert_mongo_document, safe_language_conversion
from ..database import get_database
from bson import ObjectId

router = APIRouter(prefix="/api/v1", tags=["Public"])

# ==================== NOTICES ====================

@router.get("/notices", response_model=NoticesListResponse)
async def get_notices(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    language: Optional[Language] = Query(None),
    tag: Optional[str] = Query(None),
    active_only: bool = Query(True),
    current_user: User = Depends(get_current_active_user)
):
    """Get published notices (public access for students)"""
    db = await get_database()
    
    # Build filter for FAQ model
    filter_dict = {}
    
    # Filter by expiry (FAQs with expires_at field)
    if active_only:
        filter_dict["$or"] = [
            {"expires_at": None},
            {"expires_at": {"$gte": datetime.utcnow()}}
        ]
    
    # Filter by language (FAQs have single language field)
    if language:
        filter_dict["language"] = language.value
    
    # Filter by tag (FAQs have tags array)
    if tag:
        filter_dict["tags"] = {"$in": [tag]}
    
    # Calculate skip
    skip = (page - 1) * per_page
    
    # Get total count from FAQs collection (notices are stored as FAQs)
    total = await db.faqs.count_documents(filter_dict)
    
    # Get notices from FAQs collection
    notices_cursor = db.faqs.find(filter_dict).sort([
        ("created_at", -1)  # Sort by newest first
    ]).skip(skip).limit(per_page)
    
    notices = []
    async for notice_data in notices_cursor:
        notices.append(NoticeResponse(
            id=str(notice_data["_id"]),
            title=notice_data["title"],
            body=notice_data["content"],  # Use content field from FAQ
            attachments=[],  # No attachments in FAQ model
            published_at=notice_data["created_at"],  # Use created_at as published_at
            expires_at=notice_data.get("expires_at"),
            priority=Priority.NORMAL,  # Default priority for FAQs
            languages=[notice_data.get("language", "en")],  # Single language from FAQ
            tags=notice_data.get("tags", []),
            created_by="admin",  # All FAQs are created by admin
            created_at=notice_data["created_at"],
            updated_at=notice_data["created_at"]
        ))
    
    return NoticesListResponse(
        notices=notices,
        total=total,
        page=page,
        per_page=per_page
    )

@router.get("/notices/{notice_id}", response_model=NoticeResponse)
async def get_notice_by_id(
    notice_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Get a specific notice by ID"""
    db = await get_database()
    
    # Get notice
    notice_data = await db.notices.find_one({
        "_id": ObjectId(notice_id),
        "published_at": {"$lte": datetime.utcnow()}
    })
    
    if not notice_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notice not found"
        )
    
    return NoticeResponse(
        id=str(notice_data["_id"]),
        title=notice_data["title"],
        body=notice_data["body"],
        attachments=notice_data.get("attachments", []),
        published_at=notice_data["published_at"],
        expires_at=notice_data.get("expires_at"),
        priority=Priority(notice_data["priority"]),
        languages=safe_language_conversion(notice_data.get("languages", [])),
        tags=notice_data.get("tags", []),
        created_by=str(notice_data["created_by"]),
        created_at=notice_data["created_at"],
        updated_at=notice_data["updated_at"]
    )

# ==================== DEADLINES ====================

@router.get("/deadlines", response_model=DeadlinesListResponse)
async def get_deadlines(
    upcoming_only: bool = Query(True),
    days_ahead: int = Query(30, ge=1, le=365),
    current_user: User = Depends(get_current_active_user)
):
    """Get deadlines (filtered by user department/year)"""
    db = await get_database()
    
    # Build filter
    filter_dict = {}
    
    # Filter by upcoming deadlines
    if upcoming_only:
        filter_dict["due_date"] = {"$gte": datetime.utcnow()}
        if days_ahead:
            end_date = datetime.utcnow() + timedelta(days=days_ahead)
            filter_dict["due_date"]["$lte"] = end_date
    
    # Filter by visibility (check user department, course, etc.)
    visibility_filter = {"$or": [{"visible_to": "all"}]}
    
    if current_user.department:
        visibility_filter["$or"].append({"visible_to": f"dept:{current_user.department}"})
    
    if current_user.semester:
        visibility_filter["$or"].append({"visible_to": f"year:{current_user.semester}"})
    
    filter_dict.update(visibility_filter)
    
    # Get deadlines
    deadlines_cursor = db.deadlines.find(filter_dict).sort([
        ("priority", -1),  # High priority first
        ("due_date", 1)    # Then by earliest due date
    ])
    
    deadlines = []
    total = 0
    async for deadline_data in deadlines_cursor:
        deadlines.append(DeadlineResponse(
            id=str(deadline_data["_id"]),
            title=deadline_data["title"],
            description=deadline_data["description"],
            due_date=deadline_data["due_date"],
            visible_to=deadline_data["visible_to"],
            priority=Priority(deadline_data["priority"]),
            created_by=str(deadline_data["created_by"]),
            created_at=deadline_data["created_at"]
        ))
        total += 1
    
    return DeadlinesListResponse(
        deadlines=deadlines,
        total=total
    )

@router.get("/deadlines/{deadline_id}", response_model=DeadlineResponse)
async def get_deadline_by_id(
    deadline_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Get a specific deadline by ID"""
    db = await get_database()
    
    # Get deadline with visibility check
    deadline_data = await db.deadlines.find_one({"_id": ObjectId(deadline_id)})
    
    if not deadline_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Deadline not found"
        )
    
    # Check visibility
    visible_to = deadline_data.get("visible_to", ["all"])
    if "all" not in visible_to:
        user_matches = False
        for visibility in visible_to:
            if visibility.startswith("dept:") and current_user.department:
                dept = visibility.split(":")[1]
                if current_user.department.lower() == dept.lower():
                    user_matches = True
                    break
            elif visibility.startswith("year:") and current_user.semester:
                year = visibility.split(":")[1]
                if current_user.semester == year:
                    user_matches = True
                    break
        
        if not user_matches:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied to this deadline"
            )
    
    return DeadlineResponse(
        id=str(deadline_data["_id"]),
        title=deadline_data["title"],
        description=deadline_data["description"],
        due_date=deadline_data["due_date"],
        visible_to=deadline_data["visible_to"],
        priority=Priority(deadline_data["priority"]),
        created_by=str(deadline_data["created_by"]),
        created_at=deadline_data["created_at"]
    )
