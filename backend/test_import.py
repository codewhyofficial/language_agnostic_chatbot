#!/usr/bin/env python3
"""Quick test script to verify imports work correctly"""

try:
    print("🧪 Testing imports...")
    
    from app.models import User
    print("✅ Models imported successfully")
    
    from app.config import settings
    print("✅ Config imported successfully")
    
    from app.api import router
    print("✅ API router imported successfully")
    
    print("🎉 All imports successful! Server should start properly.")
    
except Exception as e:
    print(f"❌ Import error: {e}")
    import traceback
    traceback.print_exc()
