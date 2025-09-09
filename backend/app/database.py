from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import IndexModel, TEXT, ASCENDING, DESCENDING
from typing import Optional
import os
from .config import settings

class MongoDB:
    client: Optional[AsyncIOMotorClient] = None
    database = None

# Create MongoDB connection
db = MongoDB()

async def connect_to_mongo():
    """Create database connection"""
    db.client = AsyncIOMotorClient(settings.MONGO_URI)
    db.database = db.client[settings.MONGO_DB]
    
    # Create indexes
    await create_indexes()

async def close_mongo_connection():
    """Close database connection"""
    if db.client:
        db.client.close()

async def get_database():
    """Get database instance"""
    return db.database

async def create_indexes():
    """Create all required indexes"""
    database = db.database
    
    # Users indexes
    await database.users.create_index([("email", ASCENDING)], unique=True)
    await database.users.create_index([("role", ASCENDING)])
    
    # Notices indexes  
    await database.notices.create_index([("published_at", DESCENDING)])
    await database.notices.create_index([("expires_at", ASCENDING)])
    await database.notices.create_index([("tags", ASCENDING)])
    
    # Deadlines indexes
    await database.deadlines.create_index([("due_date", ASCENDING)])
    
    # FAQs indexes
    await database.faqs.create_index([("content", TEXT)])
    await database.faqs.create_index([("language", ASCENDING)])
    
    # Embeddings indexes (if using MongoDB vector search)
    # Note: Vector indexes need to be created manually in MongoDB Atlas
    
    # Chat logs indexes
    await database.chat_logs.create_index([("user_id", ASCENDING)])
    await database.chat_logs.create_index([("session_id", ASCENDING)])
    await database.chat_logs.create_index([("created_at", DESCENDING)])
    
    # Slots indexes
    await database.slots.create_index([("staff_id", ASCENDING), ("start", ASCENDING)])
    await database.slots.create_index([("user_id", ASCENDING)])
    await database.slots.create_index([("start", ASCENDING)])
