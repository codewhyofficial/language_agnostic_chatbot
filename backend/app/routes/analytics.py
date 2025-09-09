from fastapi import APIRouter, HTTPException, status, Depends, Query
from typing import Optional, List, Dict, Any
from datetime import datetime, timedelta
from ..schemas import (
    AnalyticsSummary, ChatLogsResponse, ChatAnalyticsFilter,
    ChatLogResponse, ApiResponse
)
from ..models import User, UserRole, Language
from ..auth import get_admin_user, RoleChecker
from ..database import get_database
from ..config import settings
from bson import ObjectId
import asyncio

router = APIRouter(prefix="/api/v1/admin/analytics", tags=["Analytics"])

# Admin-only dependency
admin_required = RoleChecker([UserRole.ADMIN])

@router.get("/summary", response_model=AnalyticsSummary)
async def get_analytics_summary(
    days: int = Query(30, ge=1, le=365),
    current_user: User = Depends(admin_required)
):
    """Get analytics summary for admin dashboard"""
    db = await get_database()
    
    # Calculate date range
    end_date = datetime.utcnow()
    start_date = end_date - timedelta(days=days)
    
    # Run analytics queries concurrently
    results = await asyncio.gather(
        get_total_chats(db, start_date, end_date),
        get_total_users(db, start_date, end_date),
        get_fallback_rate(db, start_date, end_date),
        get_avg_confidence(db, start_date, end_date),
        get_top_queries(db, start_date, end_date),
        get_daily_stats(db, start_date, end_date)
    )
    
    total_chats, total_users, fallback_rate, avg_confidence, top_queries, daily_stats = results
    
    return AnalyticsSummary(
        total_chats=total_chats,
        total_users=total_users,
        fallback_rate=fallback_rate,
        avg_confidence=avg_confidence,
        top_queries=top_queries,
        daily_stats=daily_stats
    )

async def get_total_chats(db, start_date: datetime, end_date: datetime) -> int:
    """Get total number of chat sessions in date range"""
    return await db.chat_logs.count_documents({
        "created_at": {"$gte": start_date, "$lte": end_date}
    })

async def get_total_users(db, start_date: datetime, end_date: datetime) -> int:
    """Get total number of active users in date range"""
    return await db.users.count_documents({
        "last_active_at": {"$gte": start_date, "$lte": end_date}
    })

async def get_fallback_rate(db, start_date: datetime, end_date: datetime) -> float:
    """Calculate fallback rate (percentage of low-confidence responses)"""
    pipeline = [
        {"$match": {"created_at": {"$gte": start_date, "$lte": end_date}}},
        {"$unwind": "$messages"},
        {"$match": {"messages.sender": "assistant"}},
        {
            "$group": {
                "_id": None,
                "total_responses": {"$sum": 1},
                "low_confidence": {
                    "$sum": {
                        "$cond": [
                            {"$lt": ["$messages.meta.confidence", settings.FALLBACK_THRESHOLD]},
                            1,
                            0
                        ]
                    }
                }
            }
        }
    ]
    
    result = await db.chat_logs.aggregate(pipeline).to_list(1)
    if result and result[0]["total_responses"] > 0:
        return result[0]["low_confidence"] / result[0]["total_responses"]
    return 0.0

async def get_avg_confidence(db, start_date: datetime, end_date: datetime) -> float:
    """Calculate average confidence score"""
    pipeline = [
        {"$match": {"created_at": {"$gte": start_date, "$lte": end_date}}},
        {"$unwind": "$messages"},
        {"$match": {
            "messages.sender": "assistant",
            "messages.meta.confidence": {"$exists": True, "$ne": None}
        }},
        {
            "$group": {
                "_id": None,
                "avg_confidence": {"$avg": "$messages.meta.confidence"}
            }
        }
    ]
    
    result = await db.chat_logs.aggregate(pipeline).to_list(1)
    if result:
        return round(result[0]["avg_confidence"], 3)
    return 0.0

async def get_top_queries(db, start_date: datetime, end_date: datetime) -> List[Dict[str, Any]]:
    """Get top user queries (simplified - by keyword frequency)"""
    pipeline = [
        {"$match": {"created_at": {"$gte": start_date, "$lte": end_date}}},
        {"$unwind": "$messages"},
        {"$match": {"messages.sender": "user"}},
        {"$project": {
            "query": "$messages.text",
            "language": "$messages.language"
        }},
        {"$limit": 1000}  # Limit for performance
    ]
    
    result = await db.chat_logs.aggregate(pipeline).to_list(1000)
    
    # Simple keyword extraction (in a real implementation, use NLP)
    keyword_counts = {}
    for doc in result:
        query = doc["query"].lower()
        words = query.split()
        for word in words:
            if len(word) > 3:  # Skip short words
                keyword_counts[word] = keyword_counts.get(word, 0) + 1
    
    # Get top 10 keywords
    top_keywords = sorted(keyword_counts.items(), key=lambda x: x[1], reverse=True)[:10]
    
    return [{"query": keyword, "count": count, "category": "general"} for keyword, count in top_keywords]

async def get_daily_stats(db, start_date: datetime, end_date: datetime) -> List[Dict[str, Any]]:
    """Get daily chat statistics"""
    pipeline = [
        {"$match": {"created_at": {"$gte": start_date, "$lte": end_date}}},
        {
            "$group": {
                "_id": {
                    "date": {"$dateToString": {"format": "%Y-%m-%d", "date": "$created_at"}}
                },
                "chat_count": {"$sum": 1},
                "unique_users": {"$addToSet": "$user_id"}
            }
        },
        {
            "$project": {
                "date": "$_id.date",
                "chat_count": 1,
                "user_count": {"$size": "$unique_users"}
            }
        },
        {"$sort": {"date": 1}}
    ]
    
    result = await db.chat_logs.aggregate(pipeline).to_list(None)
    
    return [
        {
            "date": doc["date"],
            "chats": doc["chat_count"],
            "users": doc["user_count"],
            "avg_chats_per_user": round(doc["chat_count"] / doc["user_count"], 2) if doc["user_count"] > 0 else 0
        }
        for doc in result
    ]

@router.get("/chats", response_model=ChatLogsResponse)
async def get_chat_logs(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    start_date: Optional[datetime] = Query(None),
    end_date: Optional[datetime] = Query(None),
    min_confidence: Optional[float] = Query(None, ge=0, le=1),
    max_confidence: Optional[float] = Query(None, ge=0, le=1),
    user_id: Optional[str] = Query(None),
    language: Optional[Language] = Query(None),
    current_user: User = Depends(admin_required)
):
    """Get chat logs with filters (admin only)"""
    db = await get_database()
    
    # Build filter
    filter_dict = {}
    
    if start_date or end_date:
        date_filter = {}
        if start_date:
            date_filter["$gte"] = start_date
        if end_date:
            date_filter["$lte"] = end_date
        filter_dict["created_at"] = date_filter
    
    if user_id:
        try:
            filter_dict["user_id"] = ObjectId(user_id)
        except:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid user ID"
            )
    
    # For confidence and language filters, we need to use aggregation
    if min_confidence is not None or max_confidence is not None or language is not None:
        return await get_filtered_chat_logs_aggregation(
            db, filter_dict, page, per_page, min_confidence, max_confidence, language
        )
    
    # Simple query for basic filters
    skip = (page - 1) * per_page
    
    # Get total count
    total = await db.chat_logs.count_documents(filter_dict)
    
    # Get chat logs
    chat_logs_cursor = db.chat_logs.find(filter_dict).sort("created_at", -1).skip(skip).limit(per_page)
    
    chat_logs = []
    async for log_data in chat_logs_cursor:
        # Calculate statistics for this chat
        messages = log_data.get("messages", [])
        assistant_messages = [msg for msg in messages if msg.get("sender") == "assistant"]
        
        confidences = [
            msg.get("meta", {}).get("confidence")
            for msg in assistant_messages
            if msg.get("meta", {}).get("confidence") is not None
        ]
        
        languages = list(set([msg.get("language") for msg in messages if msg.get("language")]))
        
        chat_logs.append(ChatLogResponse(
            id=str(log_data["_id"]),
            user_id=str(log_data["user_id"]),
            session_id=log_data["session_id"],
            message_count=len(messages),
            created_at=log_data["created_at"],
            resolved=log_data.get("resolved", False),
            avg_confidence=sum(confidences) / len(confidences) if confidences else None,
            languages=[Language(lang) for lang in languages if lang in [l.value for l in Language]]
        ))
    
    return ChatLogsResponse(
        chat_logs=chat_logs,
        total=total,
        page=page,
        per_page=per_page
    )

async def get_filtered_chat_logs_aggregation(
    db, base_filter: dict, page: int, per_page: int,
    min_confidence: Optional[float], max_confidence: Optional[float], language: Optional[Language]
) -> ChatLogsResponse:
    """Get chat logs using aggregation for complex filters"""
    
    pipeline = [
        {"$match": base_filter},
        {"$unwind": "$messages"},
        {"$match": {}}  # Will add conditions below
    ]
    
    # Add confidence filters
    message_filters = {}
    if min_confidence is not None:
        message_filters["messages.meta.confidence"] = {"$gte": min_confidence}
    if max_confidence is not None:
        if "messages.meta.confidence" in message_filters:
            message_filters["messages.meta.confidence"]["$lte"] = max_confidence
        else:
            message_filters["messages.meta.confidence"] = {"$lte": max_confidence}
    
    # Add language filter
    if language:
        message_filters["messages.language"] = language.value
    
    if message_filters:
        pipeline[2]["$match"] = message_filters
    
    # Group back and paginate
    pipeline.extend([
        {
            "$group": {
                "_id": "$_id",
                "user_id": {"$first": "$user_id"},
                "session_id": {"$first": "$session_id"},
                "created_at": {"$first": "$created_at"},
                "resolved": {"$first": "$resolved"},
                "messages": {"$push": "$messages"}
            }
        },
        {"$sort": {"created_at": -1}},
        {"$skip": (page - 1) * per_page},
        {"$limit": per_page}
    ])
    
    # Execute aggregation
    results = await db.chat_logs.aggregate(pipeline).to_list(per_page)
    
    # Get total count (approximated)
    count_pipeline = pipeline[:-2]  # Remove skip and limit
    count_pipeline.append({"$count": "total"})
    count_result = await db.chat_logs.aggregate(count_pipeline).to_list(1)
    total = count_result[0]["total"] if count_result else 0
    
    # Format results
    chat_logs = []
    for log_data in results:
        messages = log_data.get("messages", [])
        assistant_messages = [msg for msg in messages if msg.get("sender") == "assistant"]
        
        confidences = [
            msg.get("meta", {}).get("confidence")
            for msg in assistant_messages
            if msg.get("meta", {}).get("confidence") is not None
        ]
        
        languages = list(set([msg.get("language") for msg in messages if msg.get("language")]))
        
        chat_logs.append(ChatLogResponse(
            id=str(log_data["_id"]),
            user_id=str(log_data["user_id"]),
            session_id=log_data["session_id"],
            message_count=len(messages),
            created_at=log_data["created_at"],
            resolved=log_data.get("resolved", False),
            avg_confidence=sum(confidences) / len(confidences) if confidences else None,
            languages=[Language(lang) for lang in languages if lang in [l.value for l in Language]]
        ))
    
    return ChatLogsResponse(
        chat_logs=chat_logs,
        total=total,
        page=page,
        per_page=per_page
    )

@router.post("/chats/{chat_id}/resolve", response_model=ApiResponse)
async def resolve_chat(
    chat_id: str,
    current_user: User = Depends(admin_required)
):
    """Mark a chat as resolved"""
    db = await get_database()
    
    result = await db.chat_logs.update_one(
        {"_id": ObjectId(chat_id)},
        {"$set": {"resolved": True}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat log not found"
        )
    
    return ApiResponse(
        status="success",
        message="Chat marked as resolved"
    )

@router.get("/usage", response_model=Dict[str, Any])
async def get_usage_statistics(
    days: int = Query(7, ge=1, le=90),
    current_user: User = Depends(admin_required)
):
    """Get system usage statistics"""
    db = await get_database()
    
    end_date = datetime.utcnow()
    start_date = end_date - timedelta(days=days)
    
    # Language usage
    language_pipeline = [
        {"$match": {"created_at": {"$gte": start_date, "$lte": end_date}}},
        {"$unwind": "$messages"},
        {"$match": {"messages.sender": "user"}},
        {
            "$group": {
                "_id": "$messages.language",
                "count": {"$sum": 1}
            }
        }
    ]
    
    language_usage = {}
    async for doc in db.chat_logs.aggregate(language_pipeline):
        language_usage[doc["_id"]] = doc["count"]
    
    # User activity by department
    user_pipeline = [
        {"$match": {"last_active_at": {"$gte": start_date, "$lte": end_date}}},
        {
            "$group": {
                "_id": "$department",
                "user_count": {"$sum": 1}
            }
        }
    ]
    
    department_activity = {}
    async for doc in db.users.aggregate(user_pipeline):
        dept = doc["_id"] or "Unknown"
        department_activity[dept] = doc["user_count"]
    
    # Response time stats (simplified)
    total_messages = await db.chat_logs.count_documents({
        "created_at": {"$gte": start_date, "$lte": end_date}
    })
    
    return {
        "period_days": days,
        "language_usage": language_usage,
        "department_activity": department_activity,
        "total_conversations": total_messages,
        "system_health": {
            "uptime_percentage": 99.5,  # Would be calculated from monitoring
            "avg_response_time_ms": 1200,  # Would be measured
            "error_rate": 0.02
        }
    }
