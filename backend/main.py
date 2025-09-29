from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from contextlib import asynccontextmanager
import uvicorn
import sentry_sdk
from sentry_sdk.integrations.fastapi import FastApiIntegration

from app.config import settings
from app.api import router as api_router
from app.database import connect_to_mongo, close_mongo_connection, get_database

# Configure Sentry if DSN is provided
if settings.SENTRY_DSN:
    sentry_sdk.init(
        dsn=settings.SENTRY_DSN,
        integrations=[FastApiIntegration()],
        traces_sample_rate=0.1,
    )

# Rate limiter
limiter = Limiter(key_func=get_remote_address)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    print("🚀 Starting Aarambh - Multilingual Campus Assistant API...")
    
    # Connect to MongoDB
    try:
        await connect_to_mongo()
        print("✅ Connected to MongoDB successfully")
        
        # Test database connection
        db = await get_database()
        await db.command('ping')
        print("✅ Database connection verified")
        
    except Exception as e:
        print(f"❌ Failed to connect to MongoDB: {e}")
        raise e
    
    print(f"🌍 Server starting on {settings.HOST}:{settings.PORT}")
    print(f"📚 API Documentation: http://{settings.HOST}:{settings.PORT}/docs")
    print(f"🔧 ReDoc Documentation: http://{settings.HOST}:{settings.PORT}/redoc")
    
    yield
    
    # Shutdown
    print("🛑 Shutting down server...")
    await close_mongo_connection()
    print("✅ Database connection closed")

# Create FastAPI instance
app = FastAPI(
    title=settings.APP_NAME,
    description=settings.APP_DESCRIPTION,
    version=settings.VERSION,
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json"
)

# Add rate limiting middleware
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=settings.ALLOW_CREDENTIALS,
    allow_methods=settings.ALLOW_METHODS,
    allow_headers=settings.ALLOW_HEADERS,
)

# Include routers
app.include_router(api_router)

# Root routes
@app.get("/")
@limiter.limit("10/minute")
async def root(request):
    return {
        "message": f"Welcome to {settings.APP_NAME}",
        "version": settings.VERSION,
        "status": "running",
        "features": [
            "🤖 AI-powered multilingual chat",
            "🔐 JWT-based authentication", 
            "📚 Document ingestion & vector search",
            "📅 Slot booking system",
            "📊 Analytics dashboard",
            "🌐 5 language support (EN, HI, MRW, MEW, SHK)"
        ],
        "endpoints": {
            "documentation": "/docs",
            "redoc": "/redoc",
            "api_root": "/api/v1",
            "health": "/health"
        }
    }

@app.get("/health")
async def health_check():
    """Health check endpoint for monitoring"""
    try:
        # Test database connection
        db = await get_database()
        await db.command('ping')
        db_status = "healthy"
    except Exception as e:
        db_status = f"unhealthy: {str(e)}"
    
    return {
        "status": "healthy" if db_status == "healthy" else "degraded",
        "message": "API is running",
        "version": settings.VERSION,
        "database": db_status,
        "environment": "development" if settings.DEBUG else "production",
        "supported_languages": settings.SUPPORTED_LANGUAGES
    }

@app.get("/api/v1/info")
async def api_info():
    """Get API information and available endpoints"""
    return {
        "name": settings.APP_NAME,
        "version": settings.VERSION,
        "description": settings.APP_DESCRIPTION,
        "supported_languages": settings.SUPPORTED_LANGUAGES,
        "endpoints": {
            "authentication": {
                "register": "POST /api/v1/auth/register",
                "login": "POST /api/v1/auth/login", 
                "profile": "GET /api/v1/auth/me",
                "refresh": "POST /api/v1/auth/refresh"
            },
            "chat": {
                "send_message": "POST /api/v1/chat/send",
                "get_session": "GET /api/v1/chat/session/{session_id}",
                "history": "GET /api/v1/chat/history",
                "feedback": "POST /api/v1/chat/feedback"
            },
            "content": {
                "notices": "GET /api/v1/notices",
                "deadlines": "GET /api/v1/deadlines"
            },
            "slots": {
                "book": "POST /api/v1/slots/book",
                "user_slots": "GET /api/v1/slots/user",
                "staff_schedule": "GET /api/v1/slots/staff"
            },
            "admin": {
                "notices": "POST /api/v1/admin/notices",
                "deadlines": "POST /api/v1/admin/deadlines",
                "ingest": "POST /api/v1/admin/faqs/ingest",
                "analytics": "GET /api/v1/admin/analytics/summary"
            }
        }
    }

# Custom error handlers
@app.exception_handler(404)
async def not_found_handler(request: Request, exc):
    return JSONResponse(
        status_code=404,
        content={
            "status": "error",
            "message": "Endpoint not found",
            "suggestion": "Check /api/v1/info for available endpoints"
        }
    )

@app.exception_handler(500)
async def internal_error_handler(request: Request, exc):
    return JSONResponse(
        status_code=500,
        content={
            "status": "error", 
            "message": "Internal server error",
            "suggestion": "Please try again later or contact support"
        }
    )

# Run the application
if __name__ == "__main__":
    print(f"""
╔══════════════════════════════════════════════════════════════════════════════════════════╗
║                           🤖 MULTILINGUAL CAMPUS CHATBOT API 🤖                          ║
╠══════════════════════════════════════════════════════════════════════════════════════════╣
║  Version: {settings.VERSION:<10} │ Environment: {'Development' if settings.DEBUG else 'Production':<12} │ Port: {settings.PORT:<5}              ║
║  Languages: EN, HI, MRW, MEW, SHK              │ Database: MongoDB                        ║
║  Features: AI Chat, Auth, Analytics, Bookings  │ LLM: Gemini                             ║
╚══════════════════════════════════════════════════════════════════════════════════════════╝
    """)
    
    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
        log_level="info"
    )
