# 🚀 Quick Start Guide - Multilingual Campus Chatbot

## ⚡ Complete System Setup (5 Minutes)

### 📋 Prerequisites
- **Python 3.11+** & **Node.js 18+**
- **MongoDB** (local or Atlas)
- **Google Gemini API Key**

---

## 🔧 Backend Setup

### 1. Setup Backend Environment
```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 2. Create Backend .env File
Create `backend/.env`:

```env
# REQUIRED - Database
MONGO_URI=mongodb://localhost:27017
MONGO_DB=campus_chatbot

# REQUIRED - Security
JWT_SECRET=your-secret-key-minimum-32-characters-long-change-in-production

# REQUIRED - AI/LLM (Get from: https://makersuite.google.com/app/apikey)
GEMINI_API_KEY=your-gemini-api-key-here

# OPTIONAL - Configuration
FALLBACK_THRESHOLD=0.65
MAX_CONTEXT_MESSAGES=6
DEBUG=true
PORT=8000

# OPTIONAL - Email (for notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

### 3. Initialize Database with Test Data
```bash
# Run seed script to create test users and content
python seed_data.py
```

### 4. Start Backend Server
```bash
# Start the FastAPI server
python main.py

# Server will start at: http://localhost:8000
# API Docs available at: http://localhost:8000/docs
```

---

## 🎨 Frontend Setup

### 1. Setup Frontend Environment
```bash
# Open new terminal and navigate to frontend
cd frontend

# Install dependencies
npm install
```

### 2. Create Frontend .env File (Optional)
Create `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_APP_NAME=CampusBot
```

### 3. Start Frontend Development Server
```bash
# Start Vite development server
npm run dev

# Frontend will start at: http://localhost:5173
```

---

## 🎯 Testing the System

### 1. Open Browser
Navigate to: **http://localhost:5173**

### 2. Test Login Credentials
The seed script creates these test accounts:

**Student Account:**
- Email: `student@demo.com`
- Password: `password`

**Admin Account:**
- Email: `admin@demo.com` 
- Password: `password`

**Hindi Student Account:**
- Email: `hindi.student@demo.com`
- Password: `password`

### 3. Test Features
1. **Login** with any test account
2. **Chat** - Ask questions like:
   - "What are the fee payment deadlines?"
   - "Tell me about hostel rules"
   - "When is the mid-semester exam?"
3. **Switch Languages** - Try Hindi or regional languages
4. **Admin Features** (admin account):
   - Create notices and deadlines
   - Upload documents
   - View analytics

---

## 🔑 API Keys Setup

### Google Gemini API Key (REQUIRED)

1. **Visit**: [Google AI Studio](https://makersuite.google.com/app/apikey)
2. **Create** a new API key
3. **Copy** the key and paste in `backend/.env` as `GEMINI_API_KEY`

### MongoDB Setup Options

#### Option A: Local MongoDB
1. **Install** MongoDB locally
2. **Start** MongoDB service
3. **Use**: `MONGO_URI=mongodb://localhost:27017`

#### Option B: MongoDB Atlas (Cloud - Recommended)
1. **Create** free account at [MongoDB Atlas](https://cloud.mongodb.com/)
2. **Create** free cluster (M0 tier)
3. **Get** connection string
4. **Use**: `MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/`

---

## 🐛 Common Issues & Solutions

### Backend Issues

**❌ MongoDB Connection Failed**
```bash
# Check if MongoDB is running locally
mongosh

# Or verify Atlas connection string
# Ensure IP address is whitelisted in Atlas
```

**❌ Gemini API Error**
```bash
# Verify API key in .env file
# Check quota limits in Google AI Studio
# Ensure API is enabled
```

**❌ Import Errors**
```bash
# Ensure virtual environment is activated
venv\Scripts\activate  # Windows
source venv/bin/activate  # Mac/Linux

# Reinstall dependencies
pip install -r requirements.txt
```

### Frontend Issues

**❌ API Connection Failed**
- Ensure backend is running on port 8000
- Check CORS settings in backend
- Verify API URL in frontend .env

**❌ Build Errors**
```bash
# Clear node modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

---

## 📱 System Architecture

```
┌─────────────────┐    HTTP/REST API    ┌──────────────────┐
│   Frontend      │◄──────────────────► │   Backend        │
│   React + Vite  │    (Port 5173)      │   FastAPI        │
│   Tailwind CSS  │                     │   (Port 8000)    │
└─────────────────┘                     └──────────────────┘
                                                 │
                                                 ▼
                                        ┌──────────────────┐
                                        │   Database       │
                                        │   MongoDB        │
                                        │   + Vector Store │
                                        └──────────────────┘
                                                 │
                                                 ▼
                                        ┌──────────────────┐
                                        │   AI/LLM         │
                                        │   Google Gemini  │
                                        │   + Embeddings   │
                                        └──────────────────┘
```

## 🎯 Feature Checklist

After setup, you should have:

✅ **Authentication System**
- User registration/login
- JWT token management
- Role-based access (Student/Admin)

✅ **Multilingual Chat**
- 5 language support (EN, HI, MRW, MEW, SHK)
- AI-powered responses
- Source attribution
- Confidence scoring

✅ **Content Management**
- Notices and deadlines
- Document upload/processing
- Real-time updates

✅ **Admin Dashboard**
- Analytics and monitoring
- User management
- System configuration

✅ **Slot Booking**
- Staff appointment booking
- Calendar integration
- Email notifications

---

## 🚀 Production Deployment

### Backend (Python/FastAPI)
- **Cloud Run** (Google Cloud)
- **Heroku** with MongoDB Atlas
- **DigitalOcean** App Platform
- **AWS ECS** or **Lambda**

### Frontend (React/Vite)
- **Vercel** (recommended)
- **Netlify**
- **GitHub Pages**
- **Firebase Hosting**

### Database
- **MongoDB Atlas** (recommended)
- **AWS DocumentDB**
- **Self-hosted MongoDB**

---

## 💡 Development Tips

1. **Use API Documentation**: http://localhost:8000/docs
2. **Check Browser Console** for frontend errors
3. **Monitor Backend Logs** in terminal
4. **Test with Postman** for API debugging
5. **Use MongoDB Compass** for database inspection

## 🤝 Support

If you encounter issues:

1. **Check this guide** for common solutions
2. **Review logs** in both terminals
3. **Verify all environment variables** are set
4. **Test API endpoints** individually
5. **Check network connectivity** between services

---

**🎉 You're all set! The multilingual campus chatbot is ready to use!**
