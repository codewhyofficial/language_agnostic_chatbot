#!/usr/bin/env python3
"""
Script to check database content and add test FAQs if needed.
This helps debug why the chatbot isn't retrieving information.
"""

import asyncio
import sys
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings
from app.models import Language

async def check_database_content():
    """Check what content is available in the database"""
    client = AsyncIOMotorClient(settings.MONGO_URI)
    db = client[settings.MONGO_DB]
    
    print("🔍 Checking database content...")
    print(f"📡 Connecting to: {settings.MONGO_URI}")
    print(f"🗃️  Database: {settings.MONGO_DB}")
    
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
            print("❌ No FAQs found! This is why the chatbot can't retrieve information.")
            await add_sample_faqs(db)
        
        # Check embeddings collection
        embedding_count = await db.embeddings.count_documents({})
        print(f"\n🧠 Embeddings collection: {embedding_count} documents")
        
        if embedding_count == 0:
            print("❌ No embeddings found! Vector search won't work.")
        
        # Check notices collection
        notice_count = await db.notices.count_documents({})
        print(f"\n📢 Notices collection: {notice_count} documents")
        
        # Check users collection
        user_count = await db.users.count_documents({})
        print(f"\n👥 Users collection: {user_count} documents")
        
        print("\n🎯 Recommendations:")
        if faq_count == 0:
            print("   • Add some FAQs using the admin panel or seed data script")
        if embedding_count == 0:
            print("   • Run document ingestion to create embeddings")
        if notice_count == 0:
            print("   • Add some notices for testing")
        
    except Exception as e:
        print(f"❌ Error checking database: {e}")
        sys.exit(1)
    finally:
        client.close()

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
        },
        {
            "title": "Library Hours and Rules",
            "content": """
            Library Information:
            
            1. Operating Hours:
               - Monday to Friday: 8 AM - 10 PM
               - Saturday: 9 AM - 6 PM
               - Sunday: 10 AM - 4 PM
               - Extended hours during exams: 7 AM - 11 PM
            
            2. Borrowing Rules:
               - Students can borrow up to 5 books
               - Loan period: 14 days
               - Renewal allowed once
               - Late fee: Rs. 5 per day per book
            
            3. Facilities:
               - Computer lab with internet
               - Study rooms (booking required)
               - Photocopy service
               - Reference section (no borrowing)
            
            4. Rules:
               - ID card mandatory for entry
               - Silence must be maintained
               - No food or drinks allowed
               - Mobile phones on silent mode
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
        print("   • Library Hours and Rules")
    except Exception as e:
        print(f"❌ Error adding sample FAQs: {e}")

if __name__ == "__main__":
    asyncio.run(check_database_content())
