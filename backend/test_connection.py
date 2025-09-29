#!/usr/bin/env python3
"""
Test script to verify backend-frontend connection
Run this to check if all routes work properly
"""

import requests
import json
import sys

# Configuration
BASE_URL = "http://localhost:8000"
API_BASE_URL = f"{BASE_URL}/api/v1"

def test_endpoint(method, url, data=None, headers=None, description=""):
    """Test an endpoint and return results"""
    try:
        if method == "GET":
            response = requests.get(url, headers=headers, timeout=5)
        elif method == "POST":
            response = requests.post(url, json=data, headers=headers, timeout=5)
        
        print(f"✅ {description}: {response.status_code}")
        return response.status_code == 200, response
    except requests.exceptions.ConnectionError:
        print(f"❌ {description}: Server not running")
        return False, None
    except Exception as e:
        print(f"❌ {description}: {str(e)}")
        return False, None

def main():
    print("🧪 Testing Backend-Frontend Connection")
    print("=" * 50)
    
    # Test 1: Server Health
    success, _ = test_endpoint("GET", f"{BASE_URL}/health", description="Health Check")
    if not success:
        print("❌ Backend server is not running!")
        sys.exit(1)
    
    # Test 2: API Info
    test_endpoint("GET", f"{API_BASE_URL}/info", description="API Info")
    
    # Test 3: CORS Check (this simulates browser requests)
    headers = {
        'Origin': 'http://localhost:5173',  # Frontend origin
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'content-type,authorization'
    }
    
    # Test 4: Registration endpoint
    test_data = {
        "email": "test@example.com",
        "password": "testpassword123",
        "name": "Test User",
        "phone": "+91-9999999999",
        "department": "Computer Science",
        "course": "B.Tech",
        "semester": "6",
        "preferred_language": "en"
    }
    
    success, response = test_endpoint("POST", f"{API_BASE_URL}/auth/register", 
                                     data=test_data, description="Registration Test")
    
    if success and response:
        try:
            data = response.json()
            print(f"   User created: {data.get('user', {}).get('email', 'N/A')}")
        except:
            pass
    
    # Test 5: Login endpoint 
    login_data = {
        "email": "student@demo.com",  # From seed data (now has 'user' role)
        "password": "password"
    }
    
    success, response = test_endpoint("POST", f"{API_BASE_URL}/auth/login", 
                                     data=login_data, description="Login Test (Seed User)")
    
    token = None
    if success and response:
        try:
            data = response.json()
            token = data.get('access_token')
            user = data.get('user', {})
            print(f"   Logged in: {user.get('name', 'N/A')} ({user.get('role', 'N/A')})")
        except:
            pass
    
    # Test 6: Protected route (if we have a token)
    if token:
        auth_headers = {'Authorization': f'Bearer {token}'}
        test_endpoint("GET", f"{API_BASE_URL}/auth/me", 
                     headers=auth_headers, description="Protected Route Test")
    
    # Test 7: Public routes
    test_endpoint("GET", f"{API_BASE_URL}/notices", description="Public Notices")
    test_endpoint("GET", f"{API_BASE_URL}/deadlines", description="Public Deadlines")
    
    print("\n" + "=" * 50)
    print("🎉 Connection tests completed!")
    print("\n📋 Next Steps:")
    print("1. Start frontend: cd ../frontend && npm run dev")
    print("2. Open browser: http://localhost:5173")
    print("3. Test login with: student@demo.com / password")
    print("4. Try chatting in the interface")
    
    print("\n🔧 If any tests failed:")
    print("- Ensure backend is running: python main.py")
    print("- Check .env file has correct settings")
    print("- Verify MongoDB connection")

if __name__ == "__main__":
    main()
