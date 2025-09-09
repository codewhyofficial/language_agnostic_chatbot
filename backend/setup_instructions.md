# 🚀 Backend Setup Instructions

## 📋 Prerequisites

1. **Python 3.11+** installed
2. **MongoDB** running (local or Atlas)
3. **Google Gemini API Key** (from Google AI Studio)

## ⚡ Quick Setup

### 1. Create Virtual Environment
```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

### 2. Install Dependencies
```bash
pip install -r requirements.txt
```

### 3. Create Environment File
Create a `.env` file in the `backend/` directory with the content below.

### 4. Start the Server
```bash
python main.py
```

The API will be available at:
- **API**: http://localhost:8000
- **Docs**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## 🔧 Environment Variables (.env file)

Create `backend/.env` with this content:

```env
# ===========================================
# MULTILINGUAL CAMPUS CHATBOT - BACKEND ENV
# ===========================================

# ===========================================
# DATABASE CONFIGURATION (REQUIRED)
# ===========================================
MONGO_URI=mongodb://localhost:27017
MONGO_DB=campus_chatbot

# For MongoDB Atlas (Cloud):
# MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/
# MONGO_DB=campus_chatbot

# ===========================================
# AUTHENTICATION & SECURITY (REQUIRED)
# ===========================================
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-32chars-min
ACCESS_TOKEN_EXPIRE_MINUTES=60
REFRESH_TOKEN_EXPIRE_DAYS=30

# ===========================================
# AI/LLM CONFIGURATION (REQUIRED)
# ===========================================
# Get this from: https://makersuite.google.com/app/apikey
GEMINI_API_KEY=your-gemini-api-key-here

EMBEDDING_MODEL=models/embedding-001
LLM_MODEL=gemini-pro

# ===========================================
# CHAT CONFIGURATION (OPTIONAL)
# ===========================================
FALLBACK_THRESHOLD=0.65
MAX_CONTEXT_MESSAGES=6
CHUNK_SIZE_TOKENS=500
CHUNK_OVERLAP_TOKENS=100

# ===========================================
# VECTOR DATABASE (OPTIONAL)
# ===========================================
VECTOR_DB_TYPE=mongo

# ===========================================
# EMAIL CONFIGURATION (OPTIONAL)
# ===========================================
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# ===========================================
# MONITORING & LOGGING (OPTIONAL)
# ===========================================
SENTRY_DSN=your-sentry-dsn-here

# ===========================================
# DEVELOPMENT SETTINGS
# ===========================================
DEBUG=true
HOST=0.0.0.0
PORT=8000
```

## 📚 Getting API Keys

### 1. Google Gemini API Key (REQUIRED)
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy and paste it as `GEMINI_API_KEY`

### 2. MongoDB Setup Options

#### Option A: Local MongoDB
1. Install MongoDB locally
2. Use: `MONGO_URI=mongodb://localhost:27017`

#### Option B: MongoDB Atlas (Cloud)
1. Create account at [MongoDB Atlas](https://cloud.mongodb.com/)
2. Create a free cluster
3. Get connection string: `MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/`

## 🎯 Testing the Setup

1. **Health Check**: GET http://localhost:8000/health
2. **API Info**: GET http://localhost:8000/api/v1/info
3. **Create Test User**: POST http://localhost:8000/api/v1/auth/register

## 🐛 Troubleshooting

### Common Issues:

1. **MongoDB Connection Failed**
   - Ensure MongoDB is running
   - Check connection string in `.env`
   - For Atlas: whitelist your IP address

2. **Gemini API Errors**
   - Verify API key is correct
   - Check quota limits in Google AI Studio
   - Ensure API is enabled

3. **Import Errors**
   - Ensure virtual environment is activated
   - Reinstall dependencies: `pip install -r requirements.txt`

4. **Port Already in Use**
   - Change `PORT=8001` in `.env`
   - Or kill process using port 8000

## 🔐 Security Notes

- Change `JWT_SECRET` in production
- Use strong passwords for database
- Enable MongoDB authentication in production
- Use HTTPS in production
- Set appropriate CORS origins

## 📊 Optional Features

### Email Notifications
- Configure SMTP settings for slot booking confirmations
- Use Gmail App Passwords for authentication

### Error Monitoring
- Set up Sentry account for error tracking
- Add `SENTRY_DSN` to environment

### Vector Search
- MongoDB Atlas Vector Search (recommended)
- Or Pinecone/Weaviate for advanced vector operations
