from fastapi import APIRouter
from .routes import auth, chat, admin, public, slots, analytics

# Create main API router
router = APIRouter()

# Include all route modules
router.include_router(auth.router)
router.include_router(chat.router)
router.include_router(admin.router)
router.include_router(public.router)
router.include_router(slots.router)
router.include_router(analytics.router)

@router.get("/api/v1")
async def api_root():
    return {
        "message": "Aarambh - Multilingual Campus Assistant API v1.0",
        "version": "1.0.0",
        "features": [
            "Multi-language chat support (EN, HI, MRW, MEW, SHK)",
            "LangChain + Gemini integration",
            "Vector-based document retrieval",
            "Admin content management",
            "Slot booking system",
            "Analytics and monitoring"
        ],
        "endpoints": {
            "auth": "/api/v1/auth",
            "chat": "/api/v1/chat",
            "admin": "/api/v1/admin",
            "public": "/api/v1/notices, /api/v1/deadlines",
            "slots": "/api/v1/slots",
            "analytics": "/api/v1/admin/analytics"
        }
    }
