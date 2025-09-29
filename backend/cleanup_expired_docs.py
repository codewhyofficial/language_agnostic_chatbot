#!/usr/bin/env python3
"""
Cron job script to clean up expired documents.
Run this script daily to remove expired documents and their embeddings.
"""

import asyncio
import sys
import os
from datetime import datetime, timezone
from bson import ObjectId

# Add the app directory to the Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import get_database
from app.models import FAQ

async def cleanup_expired_documents():
    """Remove expired documents and their associated embeddings"""
    db = await get_database()
    
    # Find all expired documents
    current_time = datetime.utcnow()
    expired_docs = await db.faqs.find({
        "expires_at": {"$lt": current_time, "$ne": None}
    }).to_list(length=None)
    
    if not expired_docs:
        print(f"[{datetime.now()}] No expired documents found")
        return
    
    print(f"[{datetime.now()}] Found {len(expired_docs)} expired documents")
    
    # Delete expired documents and their embeddings
    deleted_count = 0
    for doc in expired_docs:
        doc_id = doc["_id"]
        
        try:
            # Delete the document
            await db.faqs.delete_one({"_id": doc_id})
            
            # Delete associated embeddings
            await db.embeddings.delete_many({"doc_id": doc_id})
            
            deleted_count += 1
            print(f"[{datetime.now()}] Deleted expired document: {doc['title']} (ID: {doc_id})")
            
        except Exception as e:
            print(f"[{datetime.now()}] Error deleting document {doc_id}: {e}")
    
    print(f"[{datetime.now()}] Cleanup completed. Deleted {deleted_count} expired documents")

async def main():
    """Main function to run the cleanup"""
    try:
        await cleanup_expired_documents()
    except Exception as e:
        print(f"[{datetime.now()}] Error during cleanup: {e}")
        sys.exit(1)

if __name__ == "__main__":
    asyncio.run(main())
