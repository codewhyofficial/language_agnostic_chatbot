from fastapi import APIRouter, HTTPException, status, Depends, Query
from typing import Optional, List
from datetime import datetime, timedelta
import uuid
from ..schemas import (
    ChatSendRequest, ChatResponse, ChatSessionResponse, 
    ChatHistoryResponse, ChatFeedbackRequest, ApiResponse,
    BookSlotOption, SourceInfo, ChatMessageResponse
)
from ..models import User, ChatLog, ChatMessage, MessageSender, MessageMeta, Source
from ..auth import get_current_active_user
from ..database import get_database
from ..llm_service import llm_service
from ..config import settings
from ..utils import convert_mongo_document
from bson import ObjectId

router = APIRouter(prefix="/api/v1/chat", tags=["Chat"])

@router.post("/send", response_model=ChatResponse)
async def send_message(
    message: ChatSendRequest,
    current_user: User = Depends(get_current_active_user)
):
    """Send a chat message and get AI response"""
    db = await get_database()
    
    try:
        # Get or create chat session
        session_id = message.session_id or str(uuid.uuid4())
        
        # Get existing chat log or create new one
        chat_log = None
        if message.session_id:
            chat_log_data = await db.chat_logs.find_one({
                "session_id": session_id,
                "user_id": str(current_user.id)
            })
            if chat_log_data:
                # Convert ObjectId to string for _id field
                chat_log_data['_id'] = str(chat_log_data['_id'])
                chat_log = ChatLog(**chat_log_data)
        
        if not chat_log:
            chat_log = ChatLog(
                user_id=str(current_user.id),
                session_id=session_id,
                messages=[],
                created_at=datetime.utcnow()
            )
        
        # Add user message to chat log
        user_message = ChatMessage(
            sender=MessageSender.USER,
            text=message.text,
            language=message.language,
            timestamp=datetime.utcnow()
        )
        chat_log.messages.append(user_message)
        
        # Get chat history for context
        chat_history = chat_log.messages[-settings.MAX_CONTEXT_MESSAGES:]
        
        # Prepare user context
        user_context = {
            "department": current_user.department,
            "course": current_user.course,
            "semester": current_user.semester,
            "role": current_user.role.value,
            **message.user_context,
            **current_user.profile_context
        }
        
        # Process message through LLM pipeline
        llm_response = await llm_service.process_chat_message(
            user_text=message.text,
            language=message.language,
            user_context=user_context,
            chat_history=chat_history
        )
        
        # Create assistant message
        sources = []
        for source in llm_response.get('sources', []):
            sources.append(Source(
                doc_id=str(uuid.uuid4()) if not source.get('doc_id') else str(source['doc_id']),
                chunk_id=source.get('chunk_id', str(uuid.uuid4())),
                title=source.get('title', 'Unknown')
            ))
        
        assistant_message = ChatMessage(
            sender=MessageSender.ASSISTANT,
            text=llm_response['assistant_text'],
            language=llm_response['language'],
            timestamp=datetime.utcnow(),
            meta=MessageMeta(
                confidence=llm_response['confidence'],
                sources=sources
            )
        )
        chat_log.messages.append(assistant_message)
        
        # Save or update chat log
        if chat_log.id:
            await db.chat_logs.update_one(
                {"_id": ObjectId(chat_log.id)},
                {"$set": {
                    "messages": [msg.dict() for msg in chat_log.messages],
                    "updated_at": datetime.utcnow()
                }}
            )
        else:
            result = await db.chat_logs.insert_one(chat_log.dict(exclude={"id"}))
            chat_log.id = str(result.inserted_id)
        
        # Prepare book slot options if fallback is required
        book_slot_options = None
        if llm_response.get('fallback_required', False):
            # Get available staff for booking (simplified)
            staff_users = await db.users.find({"role": "admin"}).limit(3).to_list(3)
            book_slot_options = []
            for staff in staff_users:
                # Get available slots for next 7 days (simplified)
                available_slots = []
                base_time = datetime.utcnow().replace(hour=9, minute=0, second=0, microsecond=0)
                for day in range(7):
                    for hour in range(9, 17):  # 9 AM to 5 PM
                        slot_time = base_time.replace(hour=hour) + timedelta(days=day)
                        available_slots.append(slot_time.isoformat() + "Z")
                
                book_slot_options.append(BookSlotOption(
                    staff_id=str(staff['_id']),
                    staff_name=staff.get('name', 'Staff'),
                    available_slots=available_slots[:5]  # Limit to 5 slots
                ))
        
        # Convert sources for response
        response_sources = []
        for source_info in llm_response.get('sources', []):
            response_sources.append(SourceInfo(
                title=source_info.get('title', 'Unknown'),
                url=source_info.get('url', ''),
                excerpt=source_info.get('excerpt', ''),
                page=source_info.get('page')
            ))
        
        return ChatResponse(
            assistant_text=llm_response['assistant_text'],
            language=llm_response['language'],
            confidence=llm_response['confidence'],
            sources=response_sources,
            session_id=session_id,
            message_id=llm_response['message_id'],
            fallback_required=llm_response.get('fallback_required', False),
            book_slot_options=book_slot_options
        )
        
    except Exception as e:
        print(f"Error in send_message: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to process message"
        )

@router.get("/session/{session_id}", response_model=ChatSessionResponse)
async def get_chat_session(
    session_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Get messages from a specific chat session"""
    db = await get_database()
    
    # Get chat log
    chat_log_data = await db.chat_logs.find_one({
        "session_id": session_id,
        "user_id": str(current_user.id)
    })
    
    if not chat_log_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat session not found"
        )
    
    chat_log_data = convert_mongo_document(chat_log_data)
    # Convert ObjectId to string for _id field
    chat_log_data['_id'] = str(chat_log_data['_id'])
    chat_log = ChatLog(**chat_log_data)
    
    # Convert messages to response format
    messages = []
    for msg in chat_log.messages:
        sources = []
        if msg.meta and msg.meta.sources:
            for source in msg.meta.sources:
                # Get source document info - handle both ObjectId and UUID formats
                doc_info = None
                try:
                    # Try to convert to ObjectId first
                    doc_info = await db.faqs.find_one({"_id": ObjectId(source.doc_id)})
                except Exception:
                    # If it's not a valid ObjectId, skip document lookup
                    # This handles cases where doc_id might be a UUID or other format
                    pass
                
                sources.append(SourceInfo(
                    title=doc_info.get('title', 'Unknown') if doc_info else source.title,
                    url=doc_info.get('source_url', '') if doc_info else '',
                    excerpt='',  # Would need to get from chunk
                    page=1
                ))
        
        messages.append(ChatMessageResponse(
            sender=msg.sender.value,
            text=msg.text,
            language=msg.language,
            timestamp=msg.timestamp,
            confidence=msg.meta.confidence if msg.meta else None,
            sources=sources
        ))
    
    return ChatSessionResponse(
        session_id=session_id,
        messages=messages,
        created_at=chat_log.created_at,
        resolved=chat_log.resolved
    )

@router.get("/history", response_model=ChatHistoryResponse)
async def get_chat_history(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_active_user)
):
    """Get user's chat history (paginated)"""
    db = await get_database()
    
    # Calculate skip
    skip = (page - 1) * per_page
    
    # Get total count
    total = await db.chat_logs.count_documents({"user_id": str(current_user.id)})
    
    # Get chat logs
    chat_logs_cursor = db.chat_logs.find(
        {"user_id": str(current_user.id)}
    ).sort("created_at", -1).skip(skip).limit(per_page)
    
    sessions = []
    async for chat_log_data in chat_logs_cursor:
        # Convert ObjectId to string for _id field
        chat_log_data['_id'] = str(chat_log_data['_id'])
        chat_log = ChatLog(**chat_log_data)
        
        # Get last few messages for preview
        messages = []
        for msg in chat_log.messages[-3:]:  # Last 3 messages
            sources = []
            if msg.meta and msg.meta.sources:
                for source in msg.meta.sources[:2]:  # Limit sources for history
                    sources.append(SourceInfo(
                        title=source.title,
                        url='',
                        excerpt='',
                        page=1
                    ))
            
            messages.append(ChatMessageResponse(
                sender=msg.sender.value,
                text=msg.text,
                language=msg.language,
                timestamp=msg.timestamp,
                confidence=msg.meta.confidence if msg.meta else None,
                sources=sources
            ))
        
        sessions.append(ChatSessionResponse(
            session_id=chat_log.session_id,
            messages=messages,
            created_at=chat_log.created_at,
            resolved=chat_log.resolved
        ))
    
    return ChatHistoryResponse(
        sessions=sessions,
        total=total,
        page=page,
        per_page=per_page
    )

@router.post("/feedback", response_model=ApiResponse)
async def submit_feedback(
    feedback: ChatFeedbackRequest,
    current_user: User = Depends(get_current_active_user)
):
    """Submit feedback for a chat session"""
    db = await get_database()
    
    # Update chat log with feedback
    result = await db.chat_logs.update_one(
        {
            "session_id": feedback.session_id,
            "user_id": str(current_user.id)
        },
        {
            "$set": {
                "feedback": {
                    "rating": feedback.rating,
                    "comments": feedback.comments
                }
            }
        }
    )
    
    if result.matched_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat session not found"
        )
    
    return ApiResponse(
        status="success",
        message="Feedback submitted successfully"
    )
