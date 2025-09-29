#!/usr/bin/env python3
"""
Script to fix invalid language data in the database.
This script will update any documents that have invalid language values like 'english' to 'en'.
"""

import asyncio
import sys
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings
from app.models import Language

# Language mapping for common invalid values
LANGUAGE_MAPPING = {
    'english': 'en',
    'hindi': 'hi',
    'marwari': 'mrw',
    'mewari': 'mew',
    'shekhawati': 'shk',
    'marathi': 'mew',  # Assuming mewari is meant to be marathi
}

async def fix_language_data():
    """Fix invalid language data in all collections"""
    client = AsyncIOMotorClient(settings.MONGO_URI)
    db = client[settings.MONGO_DB]
    
    print("🔧 Starting language data fix...")
    print(f"📡 Connecting to: {settings.MONGO_URI}")
    print(f"🗃️  Database: {settings.MONGO_DB}")
    
    try:
        # Test connection
        await client.admin.command('ping')
        print("✅ Database connection successful")
        
        # Fix notices collection
        await fix_collection_languages(db.notices, "notices")
        
        # Fix faqs collection
        await fix_collection_languages(db.faqs, "faqs")
        
        # Fix embeddings collection
        await fix_collection_languages(db.embeddings, "embeddings")
        
        print("\n🎉 Language data fix completed successfully!")
        
    except Exception as e:
        print(f"❌ Error during fix: {e}")
        sys.exit(1)
    finally:
        client.close()

async def fix_collection_languages(collection, collection_name):
    """Fix language data in a specific collection"""
    print(f"\n📝 Fixing {collection_name} collection...")
    
    # Find documents with invalid language values
    invalid_docs = []
    async for doc in collection.find({}):
        needs_fix = False
        
        # Check languages array field
        if 'languages' in doc and isinstance(doc['languages'], list):
            for i, lang in enumerate(doc['languages']):
                if lang in LANGUAGE_MAPPING:
                    doc['languages'][i] = LANGUAGE_MAPPING[lang]
                    needs_fix = True
        
        # Check single language field
        if 'language' in doc and doc['language'] in LANGUAGE_MAPPING:
            doc['language'] = LANGUAGE_MAPPING[doc['language']]
            needs_fix = True
        
        if needs_fix:
            invalid_docs.append(doc)
    
    # Update documents
    if invalid_docs:
        print(f"   Found {len(invalid_docs)} documents with invalid language data")
        
        for doc in invalid_docs:
            update_data = {}
            
            # Update languages array if present
            if 'languages' in doc:
                update_data['languages'] = doc['languages']
            
            # Update single language field if present
            if 'language' in doc:
                update_data['language'] = doc['language']
            
            # Update the document
            await collection.update_one(
                {'_id': doc['_id']},
                {'$set': update_data}
            )
        
        print(f"   ✅ Updated {len(invalid_docs)} documents")
    else:
        print(f"   ✅ No invalid language data found")

if __name__ == "__main__":
    asyncio.run(fix_language_data())
