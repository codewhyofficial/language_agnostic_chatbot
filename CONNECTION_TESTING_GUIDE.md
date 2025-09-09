# 🧪 Backend-Frontend Connection Testing Guide

This guide helps you verify that your **Multilingual Campus Chatbot** system is working properly and all components can communicate effectively.

## 🚀 Quick Test Commands

### 1. Test Backend Connection
```bash
cd backend
python test_connection.py
```

### 2. Test Frontend Connection
1. Start frontend: `cd frontend && npm run dev`
2. Open browser: `http://localhost:5173/test`
3. Click "Run Connection Tests"

## 📋 Complete Testing Checklist

### ✅ Backend Tests

**1. Server Health**
- [ ] Backend starts without errors: `python main.py`
- [ ] Health endpoint accessible: `http://localhost:8000/health`
- [ ] API docs available: `http://localhost:8000/docs`

**2. Database Connection**
- [ ] MongoDB Atlas connection works
- [ ] Seed data created successfully: `python seed_data.py`
- [ ] Test users available (student@demo.com, admin@demo.com)

**3. Authentication Routes**
```bash
# Test registration
curl -X POST http://localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User",
    "phone": "+91-9999999999",
    "department": "Computer Science",
    "course": "B.Tech",
    "semester": "6",
    "preferred_language": "en"
  }'

# Test login
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "student@demo.com",
    "password": "password"
  }'
```

**4. Public Routes**
- [ ] Notices: `GET http://localhost:8000/api/v1/notices`
- [ ] Deadlines: `GET http://localhost:8000/api/v1/deadlines`

### ✅ Frontend Tests

**1. Application Loads**
- [ ] Frontend starts: `npm run dev`
- [ ] Homepage loads: `http://localhost:5173`
- [ ] No console errors in browser

**2. Navigation**
- [ ] Landing page displays properly
- [ ] Login page works: `http://localhost:5173/login`
- [ ] Registration page works: `http://localhost:5173/register`
- [ ] Test page works: `http://localhost:5173/test`

**3. Authentication Flow**
- [ ] Register new user works
- [ ] Login with seed users works (student@demo.com/password)
- [ ] Protected routes redirect properly
- [ ] Logout works

**4. API Integration**
- [ ] Frontend can call backend APIs
- [ ] Error handling works (try with backend off)
- [ ] Token refresh works
- [ ] CORS configured correctly

### ✅ End-to-End Tests

**1. Complete User Journey**
1. [ ] User visits homepage
2. [ ] User registers new account
3. [ ] User logs in successfully
4. [ ] User accesses chat page
5. [ ] User can view notices/deadlines
6. [ ] User can log out

**2. Admin Journey**
1. [ ] Admin logs in (admin@demo.com/password)
2. [ ] Admin accesses dashboard
3. [ ] Admin can create notices
4. [ ] Admin can view analytics

**3. Chat Functionality** (Requires Gemini API key)
1. [ ] User can send messages
2. [ ] AI responds (if API key configured)
3. [ ] Language switching works
4. [ ] Chat history saves

## 🛠️ Troubleshooting

### Backend Issues

**❌ Server won't start**
```bash
# Check Python virtual environment
source venv/bin/activate  # Linux/Mac
venv\Scripts\activate     # Windows

# Reinstall dependencies
pip install -r requirements.txt

# Check .env file exists and has required values
```

**❌ Database connection failed**
- Check MongoDB Atlas connection string
- Verify IP whitelist in Atlas
- Test connection: `python -c "import pymongo; client = pymongo.MongoClient('YOUR_URI'); print(client.admin.command('ping'))"`

**❌ Import errors**
```bash
# Check if all packages installed
pip list | grep -E "fastapi|pydantic|motor|pymongo"

# Reinstall problematic packages
pip uninstall python-jose -y
pip install PyJWT==2.8.0
```

### Frontend Issues

**❌ Frontend won't start**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm run dev
```

**❌ API calls fail**
- Check backend is running on port 8000
- Open browser dev tools → Network tab
- Look for CORS errors
- Verify API base URL in `src/api.js`

**❌ Authentication issues**
- Clear browser localStorage
- Check JWT tokens in dev tools
- Verify login credentials (student@demo.com/password)

### CORS Issues

**❌ CORS errors in browser**
1. Check backend CORS settings in `app/config.py`:
   ```python
   ALLOWED_ORIGINS: List[str] = [
       "http://localhost:5173",  # Vite default
       "http://localhost:3000",  # React default
   ]
   ```

2. Restart backend after CORS changes

## 🎯 Success Indicators

### ✅ Everything Working
- [ ] Backend responds to health checks
- [ ] Frontend loads without errors
- [ ] User can register/login
- [ ] API calls succeed
- [ ] Chat interface loads
- [ ] Admin dashboard accessible

### 🔧 Partial Working
- [ ] Basic auth works but chat doesn't → Missing Gemini API key
- [ ] Some API calls fail → Check specific routes
- [ ] Slow responses → Database connection issues

## 🚀 Production Readiness

Before deploying:
- [ ] Change JWT_SECRET in production
- [ ] Set DEBUG=false
- [ ] Configure proper CORS origins
- [ ] Set up HTTPS
- [ ] Configure error monitoring (Sentry)
- [ ] Set up database backups

## 📞 Quick Debugging

**Check System Status:**
```bash
# Backend health
curl http://localhost:8000/health

# Frontend connection to backend
curl http://localhost:8000/api/v1/info

# Test specific route
curl -H "Content-Type: application/json" http://localhost:8000/api/v1/notices
```

**Browser Dev Tools:**
1. F12 → Console (look for JavaScript errors)
2. Network tab (check API calls)
3. Application tab → Local Storage (check tokens)

---

## 🎉 Ready to Use!

If all tests pass, your system is ready! Users can:
- Register and login
- Chat with AI assistant (with Gemini API)
- View campus notices and deadlines
- Book slots with staff
- Switch between 5 languages
- Access admin features (for admins)

**Test Credentials:**
- Student: `student@demo.com` / `password`
- Admin: `admin@demo.com` / `password`
- Hindi Student: `hindi.student@demo.com` / `password`
