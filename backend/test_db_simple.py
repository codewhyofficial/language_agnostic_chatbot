#!/usr/bin/env python3
"""
Simple test script to check database connection and search without LLM.
This helps debug the database connection issue.
"""

import asyncio
import sys
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings
from app.models import Language

async def test_database_connection():
    """Test database connection and basic operations"""
    print("🔍 Testing database connection...")
    print(f"📡 Connecting to: {settings.MONGO_URI}")
    print(f"🗃️  Database: {settings.MONGO_DB}")
    
    client = AsyncIOMotorClient(settings.MONGO_URI)
    db = client[settings.MONGO_DB]
    
    try:
        # Test connection
        await client.admin.command('ping')
        print("✅ Database connection successful")
        
        # Check FAQs collection
        faq_count = await db.faqs.count_documents({})
        print(f"\n📚 FAQs collection: {faq_count} documents")
        
        if faq_count > 0:
            print("📋 Sample FAQs:")
            async for faq in db.faqs.find().limit(3):
                print(f"   - {faq.get('title', 'Untitled')} ({faq.get('language', 'unknown')})")
                print(f"     Content: {faq.get('content', '')[:100]}...")
        else:
            print("❌ No FAQs found! Adding sample FAQs...")
            await add_sample_faqs(db)
        
        # Test enhanced text search manually
        print("\n🔍 Testing Enhanced Text Search:")
        query_text = "fee payment"
        query_words = query_text.lower().split()
        
        results = []
        async for doc in db.faqs.find({"language": Language.EN.value}):
            content_lower = doc['content'].lower()
            title_lower = doc.get('title', '').lower()
            
            # Calculate relevance score based on keyword matches
            score = 0.0
            for word in query_words:
                if word in content_lower:
                    score += 0.3
                if word in title_lower:
                    score += 0.5
            
            if score > 0:
                results.append({
                    'text': doc['content'][:500] + '...' if len(doc['content']) > 500 else doc['content'],
                    'score': min(score, 1.0),
                    'title': doc.get('title', 'FAQ'),
                })
        
        # Sort by score and return top 3
        results.sort(key=lambda x: x['score'], reverse=True)
        results = results[:3]
        
        print(f"   Found {len(results)} results for '{query_text}'")
        for i, result in enumerate(results, 1):
            print(f"   {i}. {result['title']} (score: {result['score']:.2f})")
            print(f"      {result['text'][:100]}...")
        
    except Exception as e:
        print(f"❌ Error during testing: {e}")
        import traceback
        traceback.print_exc()
    finally:
        client.close()
        print("\n🔌 Database connection closed")

async def add_sample_faqs(db):
    """Add sample FAQs for testing"""
    print("\n🌱 Adding sample FAQs...")
    
    sample_faqs = [
        {
            "title": "Fee Payment Information",
            "content": """
            Semester Fee Payment Guidelines:
            
            1. Payment Methods:
               - Online payment through college portal
               - Bank transfer to college account
               - Cash payment at accounts office
            
            2. Payment Schedule:
               - Odd Semester: August-September
               - Even Semester: January-February
               - Late fee applicable after deadline
            
            3. Required Documents:
               - Fee receipt from previous semester
               - Student ID card
               - Bank transaction receipt (for online payments)
            
            4. Contact Information:
               - Accounts Office: accounts@college.edu
               - Phone: +91-xxx-xxx-xxxx
               - Office Hours: 9 AM - 5 PM (Mon-Fri)
            """,
            "source_type": "faq",
            "source_url": None,
            "language": Language.EN.value,
            "chunks": [],
            "created_at": "2025-01-27T00:00:00Z"
        },
        {
            "title": "Hostel Rules and Regulations",
            "content": """
            Hostel Guidelines for Students:
            
            1. Check-in/Check-out:
               - Check-in: 6 AM - 10 PM
               - Check-out: 6 AM - 8 PM
               - Late entry requires permission from warden
            
            2. Visitor Policy:
               - Visitors allowed between 4 PM - 7 PM
               - Prior registration required at reception
               - ID proof mandatory for all visitors
            
            3. Facilities:
               - 24/7 water supply
               - WiFi in all rooms
               - Common room with TV
               - Laundry service available
            
            4. Rules:
               - No loud music after 10 PM
               - Alcohol and smoking prohibited
               - Regular room cleaning mandatory
               - Damage charges applicable
            """,
            "source_type": "faq",
            "source_url": None,
            "language": Language.EN.value,
            "chunks": [],
            "created_at": "2025-01-27T00:00:00Z"
        }
    ]
    
    try:
        result = await db.faqs.insert_many(sample_faqs)
        print(f"✅ Added {len(result.inserted_ids)} sample FAQs")
        print("   • Fee Payment Information")
        print("   • Hostel Rules and Regulations")
    except Exception as e:
        print(f"❌ Error adding sample FAQs: {e}")

if __name__ == "__main__":
    asyncio.run(test_database_connection())
