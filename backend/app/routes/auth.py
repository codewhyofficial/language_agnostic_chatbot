from fastapi import APIRouter, HTTPException, status, Depends
from fastapi.security import HTTPAuthorizationCredentials
from datetime import datetime, timedelta
from ..schemas import (
    UserRegister, UserLogin, TokenResponse, UserProfile, 
    RefreshTokenRequest, ApiResponse, UserProfileUpdate
)
from ..models import User
from ..auth import (
    get_password_hash, authenticate_user, create_access_token, 
    create_refresh_token, verify_token, get_current_active_user,
    get_user_by_email
)
from ..database import get_database
from ..config import settings
from bson import ObjectId

router = APIRouter(prefix="/api/v1/auth", tags=["Authentication"])

@router.post("/register", response_model=ApiResponse)
async def register_user(user_data: UserRegister):
    """Register a new user"""
    db = await get_database()
    
    # Check if user already exists
    existing_user = await get_user_by_email(user_data.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email already exists"
        )
    
    # Hash password
    hashed_password = get_password_hash(user_data.password)
    
    # Create user document
    # SECURITY: Always set role to 'user' for new registrations
    # Only admins can assign admin roles through the admin panel
    user_doc = {
        "email": user_data.email,
        "password_hash": hashed_password,
        "role": "user",  # Force role to 'user' for security
        "name": user_data.name,
        "phone": user_data.phone,
        "department": user_data.department,
        "course": user_data.course,
        "semester": user_data.semester,
        "preferred_language": user_data.preferred_language,
        "profile_context": user_data.profile_context or {},
        "is_active": True,  # New users are active by default
        "created_at": datetime.utcnow(),
        "last_active_at": datetime.utcnow()
    }
    
    # Insert user
    result = await db.users.insert_one(user_doc)
    
    return ApiResponse(
        status="success",
        message="User registered successfully",
        data={"user_id": str(result.inserted_id)}
    )

@router.post("/login", response_model=TokenResponse)
async def login_user(login_data: UserLogin):
    """Authenticate user and return JWT tokens"""
    
    # Authenticate user
    user = await authenticate_user(login_data.email, login_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Create access token
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(user.id), "email": user.email, "role": user.role},
        expires_delta=access_token_expires
    )
    
    # Create refresh token
    refresh_token = create_refresh_token(
        data={"sub": str(user.id), "email": user.email}
    )
    
    # Convert user to profile
    user_profile = UserProfile(
        id=str(user.id),
        name=user.name,
        email=user.email,
        role=user.role,
        department=user.department,
        course=user.course,
        semester=user.semester,
        preferred_language=user.preferred_language,
        phone=user.phone,
        profile_context=user.profile_context,
        created_at=user.created_at,
        last_active_at=user.last_active_at
    )
    
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        user=user_profile
    )

@router.get("/me", response_model=UserProfile)
async def get_current_user_profile(current_user: User = Depends(get_current_active_user)):
    """Get current user profile"""
    return UserProfile(
        id=str(current_user.id),
        name=current_user.name,
        email=current_user.email,
        role=current_user.role,
        department=current_user.department,
        course=current_user.course,
        semester=current_user.semester,
        preferred_language=current_user.preferred_language,
        phone=current_user.phone,
        profile_context=current_user.profile_context,
        created_at=current_user.created_at,
        last_active_at=current_user.last_active_at
    )

@router.put("/me", response_model=ApiResponse)
async def update_user_profile(
    profile_data: UserProfileUpdate,
    current_user: User = Depends(get_current_active_user)
):
    """Update current user profile"""
    db = await get_database()
    
    # Prepare update data (only include fields that are provided)
    update_data = {}
    if profile_data.name is not None:
        update_data["name"] = profile_data.name
    if profile_data.phone is not None:
        update_data["phone"] = profile_data.phone
    if profile_data.department is not None:
        update_data["department"] = profile_data.department
    if profile_data.course is not None:
        update_data["course"] = profile_data.course
    if profile_data.semester is not None:
        update_data["semester"] = profile_data.semester
    if profile_data.preferred_language is not None:
        update_data["preferred_language"] = profile_data.preferred_language
    if profile_data.profile_context is not None:
        update_data["profile_context"] = profile_data.profile_context
    
    update_data["last_active_at"] = datetime.utcnow()
    
    # Update user
    await db.users.update_one(
        {"_id": ObjectId(current_user.id)},
        {"$set": update_data}
    )
    
    return ApiResponse(
        status="success",
        message="Profile updated successfully"
    )

@router.post("/refresh", response_model=TokenResponse)
async def refresh_access_token(refresh_data: RefreshTokenRequest):
    """Refresh access token using refresh token"""
    
    try:
        # Verify refresh token
        payload = verify_token(refresh_data.refresh_token)
        
        # Check if it's a refresh token
        if payload.get("type") != "refresh":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid refresh token"
            )
        
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid refresh token"
            )
        
        # Get user from database
        db = await get_database()
        user_data = await db.users.find_one({"_id": ObjectId(user_id)})
        if not user_data:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User not found"
            )
        
        user = User(**user_data)
        
        # Create new access token
        access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": str(user.id), "email": user.email, "role": user.role},
            expires_delta=access_token_expires
        )
        
        # Convert user to profile
        user_profile = UserProfile(
            id=str(user.id),
            name=user.name,
            email=user.email,
            role=user.role,
            department=user.department,
            course=user.course,
            semester=user.semester,
            preferred_language=user.preferred_language,
            phone=user.phone,
            profile_context=user.profile_context,
            created_at=user.created_at,
            last_active_at=user.last_active_at
        )
        
        return TokenResponse(
            access_token=access_token,
            token_type="bearer",
            expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
            user=user_profile
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate refresh token"
        )

@router.post("/logout", response_model=ApiResponse)
async def logout_user(current_user: User = Depends(get_current_active_user)):
    """Logout user (client should delete tokens)"""
    return ApiResponse(
        status="success",
        message="Logged out successfully"
    )
