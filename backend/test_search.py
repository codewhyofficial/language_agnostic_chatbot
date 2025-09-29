#!/usr/bin/env python3
"""
Test script to verify the chatbot's search functionality.
This helps debug why information retrieval isn't working.
"""

import asyncio
import sys
from app.llm_service import llm_service
from app.models import Language
from app.database import connect_to_mongo, close_mongo_connection

async def test_search_functionality():
    """Test the search functionality"""
    print("🧪 Testing search functionality...")
    
    try:
        # Initialize database connection
        print("🔌 Connecting to database...")
        await connect_to_mongo()
        print("✅ Database connected")
        
        # Test enhanced text search
        print("\n1. Testing Enhanced Text Search:")
        results = await llm_service.enhanced_text_search("fee payment", Language.EN, 3)
        print(f"   Found {len(results)} results for 'fee payment'")
        
        for i, result in enumerate(results, 1):
            print(f"   {i}. {result['title']} (score: {result['score']:.2f})")
            print(f"      {result['text'][:100]}...")
        
        # Test fallback text search
        print("\n2. Testing Fallback Text Search:")
        fallback_results = await llm_service.fallback_text_search(Language.EN, 3)
        print(f"   Found {len(fallback_results)} results")
        
        for i, result in enumerate(fallback_results, 1):
            print(f"   {i}. {result['title']} (score: {result['score']:.2f})")
            print(f"      {result['text'][:100]}...")
        
        # Test full chat message processing
        print("\n3. Testing Full Chat Processing:")
        test_response = await llm_service.process_chat_message(
            user_text="What are the fee payment methods?",
            language=Language.EN,
            user_context={"department": "Computer Science"},
            chat_history=[]
        )
        
        print(f"   Response: {test_response['assistant_text']}")
        print(f"   Confidence: {test_response['confidence']:.2f}")
        print(f"   Sources: {len(test_response.get('sources', []))}")
        
        if test_response.get('sources'):
            print("   Source details:")
            for source in test_response['sources']:
                print(f"     - {source['title']}")
        
    except Exception as e:
        print(f"❌ Error during testing: {e}")
        import traceback
        traceback.print_exc()
    finally:
        # Close database connection
        await close_mongo_connection()
        print("\n🔌 Database connection closed")

if __name__ == "__main__":
    asyncio.run(test_search_functionality())
