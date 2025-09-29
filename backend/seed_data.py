#!/usr/bin/env python3
"""
Seed Data Script for Aarambh - Multilingual Campus Assistant
Run this script to populate the database with initial test data.
"""

import asyncio
import sys
from datetime import datetime, timedelta
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
from app.config import settings
from app.models import UserRole, Language, Priority

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

async def create_test_users():
    """Create test users (student and admin)"""
    client = AsyncIOMotorClient(settings.MONGO_URI)
    db = client[settings.MONGO_DB]
    
    # Check if users already exist
    existing_users = await db.users.count_documents({})
    if existing_users > 0:
        print("👥 Users already exist, skipping user creation")
        return
    
    test_users = [
        {
            "email": "student@demo.com",
            "password_hash": pwd_context.hash("password"),
            "role": UserRole.USER.value,
            "name": "Demo Student",
            "phone": "+91-9876543210",
            "department": "Computer Science",
            "course": "B.Tech",
            "semester": "6",
            "preferred_language": Language.EN.value,
            "profile_context": {
                "roll_no": "CS2021001",
                "hostel": "Hostel A",
                "year": "3rd Year"
            },
            "created_at": datetime.utcnow(),
            "last_active_at": datetime.utcnow()
        },
        {
            "email": "admin@demo.com", 
            "password_hash": pwd_context.hash("password"),
            "role": UserRole.ADMIN.value,
            "name": "Admin User",
            "phone": "+91-9876543211",
            "department": "Administration",
            "course": "Staff",
            "semester": None,
            "preferred_language": Language.EN.value,
            "profile_context": {
                "employee_id": "ADMIN001",
                "designation": "System Administrator"
            },
            "created_at": datetime.utcnow(),
            "last_active_at": datetime.utcnow()
        },
        {
            "email": "hindi.student@demo.com",
            "password_hash": pwd_context.hash("password"), 
            "role": UserRole.USER.value,
            "name": "राज शर्मा",
            "phone": "+91-9876543212",
            "department": "Electronics",
            "course": "B.Tech", 
            "semester": "4",
            "preferred_language": Language.HI.value,
            "profile_context": {
                "roll_no": "EC2022015",
                "hostel": "Hostel B"
            },
            "created_at": datetime.utcnow(),
            "last_active_at": datetime.utcnow()
        }
    ]
    
    result = await db.users.insert_many(test_users)
    print(f"✅ Created {len(result.inserted_ids)} test users")
    print("📋 Login credentials:")
    print("   Student: student@demo.com / password")
    print("   Admin: admin@demo.com / password") 
    print("   Hindi Student: hindi.student@demo.com / password")

async def create_sample_notices():
    """Create sample notices"""
    client = AsyncIOMotorClient(settings.MONGO_URI)
    db = client[settings.MONGO_DB]
    
    # Get admin user ID
    admin = await db.users.find_one({"role": UserRole.ADMIN.value})
    if not admin:
        print("❌ No admin user found, skipping notice creation")
        return
    
    admin_id = admin["_id"]
    
    sample_notices = [
        {
            "title": "Fee Payment Deadline Extended",
            "body": "The last date for semester fee payment has been extended to 30th September 2025. Students can pay online through the college portal or visit the accounts office during office hours (9 AM - 5 PM).",
            "attachments": [
                {
                    "type": "link",
                    "url": "https://college.edu/fee-payment",
                    "title": "Fee Payment Portal"
                }
            ],
            "published_at": datetime.utcnow(),
            "expires_at": datetime.utcnow() + timedelta(days=30),
            "priority": Priority.HIGH.value,
            "languages": [Language.EN.value, Language.HI.value],
            "tags": ["fees", "payment", "deadline"],
            "created_by": admin_id,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        },
        {
            "title": "Mid-Semester Examination Schedule",
            "body": "Mid-semester examinations will be conducted from 15th October to 25th October 2025. Students are advised to check their individual timetables on the student portal. Hall tickets will be available from 10th October.",
            "attachments": [],
            "published_at": datetime.utcnow(),
            "expires_at": datetime.utcnow() + timedelta(days=45),
            "priority": Priority.NORMAL.value,
            "languages": [Language.EN.value],
            "tags": ["examination", "schedule", "mid-sem"],
            "created_by": admin_id,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        },
        {
            "title": "Library Hours Extended",
            "body": "Library hours have been extended during examination period. New timings: 7 AM - 11 PM (Monday to Sunday). Students need to carry their ID cards for entry after 9 PM.",
            "attachments": [],
            "published_at": datetime.utcnow(),
            "expires_at": None,  # No expiry
            "priority": Priority.LOW.value,
            "languages": [Language.EN.value],
            "tags": ["library", "hours", "facility"],
            "created_by": admin_id,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
    ]
    
    result = await db.notices.insert_many(sample_notices)
    print(f"✅ Created {len(result.inserted_ids)} sample notices")

async def create_sample_deadlines():
    """Create sample deadlines"""
    client = AsyncIOMotorClient(settings.MONGO_URI)
    db = client[settings.MONGO_DB]
    
    # Get admin user ID
    admin = await db.users.find_one({"role": UserRole.ADMIN.value})
    if not admin:
        print("❌ No admin user found, skipping deadline creation")
        return
    
    admin_id = admin["_id"]
    
    sample_deadlines = [
        {
            "title": "Semester Fee Payment",
            "description": "Last date to pay semester fees online or at accounts office",
            "due_date": datetime.utcnow() + timedelta(days=15),
            "visible_to": ["all"],
            "priority": Priority.HIGH.value,
            "created_by": admin_id,
            "created_at": datetime.utcnow()
        },
        {
            "title": "Assignment Submission - Data Structures",
            "description": "Submit Assignment 2 on linked lists and binary trees",
            "due_date": datetime.utcnow() + timedelta(days=7),
            "visible_to": ["dept:Computer Science"],
            "priority": Priority.NORMAL.value,
            "created_by": admin_id,
            "created_at": datetime.utcnow()
        },
        {
            "title": "Hostel Room Allotment",
            "description": "Submit hostel room preference form for next semester",
            "due_date": datetime.utcnow() + timedelta(days=30),
            "visible_to": ["all"],
            "priority": Priority.NORMAL.value,
            "created_by": admin_id,
            "created_at": datetime.utcnow()
        },
        {
            "title": "Internship Report Submission",
            "description": "Final year students must submit internship reports",
            "due_date": datetime.utcnow() + timedelta(days=10),
            "visible_to": ["year:4"],
            "priority": Priority.HIGH.value,
            "created_by": admin_id,
            "created_at": datetime.utcnow()
        }
    ]
    
    result = await db.deadlines.insert_many(sample_deadlines)
    print(f"✅ Created {len(result.inserted_ids)} sample deadlines")

async def create_sample_faqs():
    """Create sample FAQ documents"""
    client = AsyncIOMotorClient(settings.MONGO_URI)
    db = client[settings.MONGO_DB]
    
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
            "created_at": datetime.utcnow()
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
            "created_at": datetime.utcnow()
        },
        {
            "title": "Fee Payment Information (Hindi)",
            "content": """
            Semester Fee Payment Guidelines (Hindi):
            
            1. Payment Methods:
               - Online payment through college portal
               - Bank transfer to college account
               - Cash payment at accounts office
            
            2. Payment Schedule:
               - Odd Semester: August-September
               - Even Semester: January-February
               - Late fee applicable after deadline
            
            3. Required Documents:
               - Previous semester fee receipt
               - Student ID card
               - Bank transaction receipt (for online payments)
            
            4. Contact Information:
               - Accounts Office: accounts@college.edu
               - Phone: +91-xxx-xxx-xxxx
               - Office Hours: 9 AM - 5 PM (Mon-Fri)
            """,
            "source_type": "faq",
            "source_url": None,
            "language": Language.HI.value,
            "chunks": [],
            "created_at": datetime.utcnow()
        }
    ]
    
    result = await db.faqs.insert_many(sample_faqs)
    print(f"✅ Created {len(result.inserted_ids)} sample FAQs")

async def main():
    """Main function to run all seed operations"""
    print("🌱 Starting database seeding...")
    print(f"📡 Connecting to: {settings.MONGO_URI}")
    print(f"🗃️  Database: {settings.MONGO_DB}")
    
    try:
        # Test connection
        client = AsyncIOMotorClient(settings.MONGO_URI)
        await client.admin.command('ping')
        print("✅ Database connection successful")
        
        # Run seed operations
        await create_test_users()
        await create_sample_notices() 
        await create_sample_deadlines()
        await create_sample_faqs()
        
        print("\n🎉 Database seeding completed successfully!")
        print("\n📊 Summary:")
        print("   • Test users created (student, admin, hindi student)")
        print("   • Sample notices created")
        print("   • Sample deadlines created") 
        print("   • Sample FAQs created")
        print("\n🚀 You can now start the backend server:")
        print("   python main.py")
        
    except Exception as e:
        print(f"❌ Error during seeding: {e}")
        sys.exit(1)
    finally:
        client.close()

if __name__ == "__main__":
    asyncio.run(main())
