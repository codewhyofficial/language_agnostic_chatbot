from fastapi import APIRouter, HTTPException, status, Depends, Query
from typing import Optional, List
from datetime import datetime, timedelta
from ..schemas import (
    SlotBookRequest, SlotResponse, UserSlotsResponse, 
    StaffScheduleResponse, ApiResponse
)
from ..models import User, UserRole, Slot, SlotStatus
from ..auth import get_current_active_user, RoleChecker
from ..database import get_database
from bson import ObjectId

router = APIRouter(prefix="/api/v1/slots", tags=["Slot Booking"])

@router.post("/book", response_model=SlotResponse)
async def book_slot(
    slot_request: SlotBookRequest,
    current_user: User = Depends(get_current_active_user)
):
    """Book a slot with staff member"""
    db = await get_database()
    
    # Validate staff member exists
    staff_member = await db.users.find_one({
        "_id": ObjectId(slot_request.staff_id),
        "role": UserRole.ADMIN.value
    })
    
    if not staff_member:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Staff member not found"
        )
    
    # Validate slot timing (must be in the future and reasonable duration)
    # Convert to UTC for comparison, but be more lenient with timezone differences
    now = datetime.utcnow()
    start_time = slot_request.start.replace(tzinfo=None) if slot_request.start.tzinfo else slot_request.start
    
    # Add buffer time (2 hours) to account for timezone differences
    buffer_time = now + timedelta(hours=2)
    
    if start_time <= buffer_time:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Slot must be at least 2 hours in the future to account for timezone differences"
        )
    
    if slot_request.end <= slot_request.start:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="End time must be after start time"
        )
    
    # Check slot duration (15 min to 2 hours)
    duration = slot_request.end - slot_request.start
    if duration < timedelta(minutes=15) or duration > timedelta(hours=2):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Slot duration must be between 15 minutes and 2 hours"
        )
    
    # Check for conflicts with existing bookings
    conflict_query = {
        "staff_id": ObjectId(slot_request.staff_id),
        "status": {"$in": [SlotStatus.BOOKED.value, SlotStatus.COMPLETED.value]},
        "$or": [
            {
                "start": {"$lt": slot_request.end},
                "end": {"$gt": slot_request.start}
            }
        ]
    }
    
    existing_slot = await db.slots.find_one(conflict_query)
    if existing_slot:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Time slot conflicts with existing booking"
        )
    
    # Check if user already has a slot with the same staff on the same day
    day_start = start_time.replace(hour=0, minute=0, second=0, microsecond=0)
    day_end = day_start + timedelta(days=1)
    
    existing_user_slot = await db.slots.find_one({
        "user_id": ObjectId(current_user.id),
        "staff_id": ObjectId(slot_request.staff_id),
        "start": {"$gte": day_start, "$lt": day_end},
        "status": {"$in": [SlotStatus.BOOKED.value, SlotStatus.COMPLETED.value]}
    })
    
    if existing_user_slot:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You already have a slot booked with this staff member today"
        )
    
    # Create slot
    slot_doc = {
        "user_id": ObjectId(current_user.id),
        "staff_id": ObjectId(slot_request.staff_id),
        "start": slot_request.start,
        "end": slot_request.end,
        "status": SlotStatus.BOOKED.value,
        "reason": slot_request.reason,
        "created_at": datetime.utcnow()
    }
    
    result = await db.slots.insert_one(slot_doc)
    
    return SlotResponse(
        id=str(result.inserted_id),
        user_id=str(current_user.id),
        staff_id=slot_request.staff_id,
        start=slot_request.start,
        end=slot_request.end,
        status=SlotStatus.BOOKED,
        reason=slot_request.reason,
        created_at=slot_doc["created_at"]
    )

@router.get("/user", response_model=UserSlotsResponse)
async def get_user_slots(
    status: Optional[SlotStatus] = Query(None),
    upcoming_only: bool = Query(True),
    current_user: User = Depends(get_current_active_user)
):
    """Get current user's slots"""
    db = await get_database()
    
    # Build filter
    filter_dict = {"user_id": ObjectId(current_user.id)}
    
    if status:
        filter_dict["status"] = status.value
    
    if upcoming_only:
        filter_dict["start"] = {"$gte": datetime.utcnow()}
    
    # Get slots
    slots_cursor = db.slots.find(filter_dict).sort("start", 1)  # Sort by start time
    
    slots = []
    total = 0
    async for slot_data in slots_cursor:
        slots.append(SlotResponse(
            id=str(slot_data["_id"]),
            user_id=str(slot_data["user_id"]),
            staff_id=str(slot_data["staff_id"]),
            start=slot_data["start"],
            end=slot_data["end"],
            status=SlotStatus(slot_data["status"]),
            reason=slot_data["reason"],
            created_at=slot_data["created_at"]
        ))
        total += 1
    
    return UserSlotsResponse(
        slots=slots,
        total=total
    )

@router.get("/staff", response_model=List[StaffScheduleResponse])
async def get_staff_schedule(
    staff_id: Optional[str] = Query(None),
    date: Optional[str] = Query(None),  # Format: YYYY-MM-DD
    current_user: User = Depends(get_current_active_user)
):
    """Get staff schedule for booking"""
    db = await get_database()
    
    # Parse date or use today
    if date:
        try:
            target_date = datetime.strptime(date, "%Y-%m-%d").date()
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid date format. Use YYYY-MM-DD"
            )
    else:
        target_date = datetime.utcnow().date()
    
    # Get staff members (either specific staff or all admins)
    staff_filter = {"role": UserRole.ADMIN.value}
    if staff_id:
        try:
            staff_filter["_id"] = ObjectId(staff_id)
        except:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid staff ID"
            )
    
    staff_members = await db.users.find(staff_filter).to_list(10)
    
    if not staff_members:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Staff member(s) not found"
        )
    
    schedules = []
    
    for staff in staff_members:
        staff_id_obj = staff["_id"]
        
        # Get existing slots for the day
        day_start = datetime.combine(target_date, datetime.min.time())
        day_end = day_start + timedelta(days=1)
        
        existing_slots_cursor = db.slots.find({
            "staff_id": staff_id_obj,
            "start": {"$gte": day_start, "$lt": day_end},
            "status": {"$in": [SlotStatus.BOOKED.value, SlotStatus.COMPLETED.value]}
        }).sort("start", 1)
        
        booked_slots = []
        async for slot_data in existing_slots_cursor:
            booked_slots.append(SlotResponse(
                id=str(slot_data["_id"]),
                user_id=str(slot_data["user_id"]),
                staff_id=str(slot_data["staff_id"]),
                start=slot_data["start"],
                end=slot_data["end"],
                status=SlotStatus(slot_data["status"]),
                reason=slot_data["reason"],
                created_at=slot_data["created_at"]
            ))
        
        # Generate available time slots (9 AM to 5 PM, 30-minute slots)
        available_slots = []
        current_time = datetime.combine(target_date, datetime.min.time().replace(hour=9))
        end_time = datetime.combine(target_date, datetime.min.time().replace(hour=17))
        
        # Skip past slots if it's today - use local time for better UX
        if target_date == datetime.utcnow().date():
            now = datetime.utcnow()
            # Add 5.5 hours for IST (Indian Standard Time) - adjust as needed
            local_now = now + timedelta(hours=5, minutes=30)
            if current_time < local_now:
                current_time = local_now.replace(minute=0, second=0, microsecond=0)
                # Round up to next 30-minute slot
                if current_time.minute > 0:
                    current_time = current_time.replace(minute=30 if current_time.minute <= 30 else 0)
                    if current_time.minute == 0:
                        current_time += timedelta(hours=1)
        
        while current_time < end_time:
            slot_end = current_time + timedelta(minutes=30)
            
            # Check if this slot conflicts with existing bookings
            conflict = False
            for booked_slot in booked_slots:
                if (current_time < booked_slot.end and slot_end > booked_slot.start):
                    conflict = True
                    break
            
            if not conflict:
                available_slots.append(current_time.isoformat() + "Z")
            
            current_time += timedelta(minutes=30)
        
        schedules.append(StaffScheduleResponse(
            staff_id=str(staff_id_obj),
            staff_name=staff.get("name", "Staff"),
            date=target_date.isoformat(),
            slots=booked_slots,
            available_slots=available_slots
        ))
    
    return schedules

@router.put("/cancel/{slot_id}", response_model=ApiResponse)
async def cancel_slot(
    slot_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Cancel a booked slot"""
    db = await get_database()
    
    # Find slot
    slot_data = await db.slots.find_one({
        "_id": ObjectId(slot_id),
        "user_id": ObjectId(current_user.id)
    })
    
    if not slot_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Slot not found"
        )
    
    # Check if slot can be cancelled (must be at least 1 hour before start time)
    if slot_data["start"] - datetime.utcnow() < timedelta(hours=1):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot cancel slot less than 1 hour before start time"
        )
    
    # Check if already cancelled or completed
    if slot_data["status"] in [SlotStatus.CANCELLED.value, SlotStatus.COMPLETED.value]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Slot is already cancelled or completed"
        )
    
    # Update slot status
    await db.slots.update_one(
        {"_id": ObjectId(slot_id)},
        {"$set": {"status": SlotStatus.CANCELLED.value}}
    )
    
    return ApiResponse(
        status="success",
        message="Slot cancelled successfully"
    )

# Admin routes for managing slots
admin_required = RoleChecker([UserRole.ADMIN])

@router.get("/admin/all", response_model=List[SlotResponse])
async def get_all_slots_admin(
    date: Optional[str] = Query(None),
    staff_id: Optional[str] = Query(None),
    status: Optional[SlotStatus] = Query(None),
    current_user: User = Depends(admin_required)
):
    """Get all slots (admin only)"""
    db = await get_database()
    
    # Build filter
    filter_dict = {}
    
    if date:
        try:
            target_date = datetime.strptime(date, "%Y-%m-%d").date()
            day_start = datetime.combine(target_date, datetime.min.time())
            day_end = day_start + timedelta(days=1)
            filter_dict["start"] = {"$gte": day_start, "$lt": day_end}
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid date format. Use YYYY-MM-DD"
            )
    
    if staff_id:
        filter_dict["staff_id"] = ObjectId(staff_id)
    
    if status:
        filter_dict["status"] = status.value
    
    # Get slots
    slots_cursor = db.slots.find(filter_dict).sort("start", 1)
    
    slots = []
    async for slot_data in slots_cursor:
        slots.append(SlotResponse(
            id=str(slot_data["_id"]),
            user_id=str(slot_data["user_id"]),
            staff_id=str(slot_data["staff_id"]),
            start=slot_data["start"],
            end=slot_data["end"],
            status=SlotStatus(slot_data["status"]),
            reason=slot_data["reason"],
            created_at=slot_data["created_at"]
        ))
    
    return slots

@router.put("/admin/complete/{slot_id}", response_model=ApiResponse)
async def complete_slot_admin(
    slot_id: str,
    current_user: User = Depends(admin_required)
):
    """Mark slot as completed (admin only)"""
    db = await get_database()
    
    # Update slot status
    result = await db.slots.update_one(
        {"_id": ObjectId(slot_id), "status": SlotStatus.BOOKED.value},
        {"$set": {"status": SlotStatus.COMPLETED.value}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Slot not found or not in booked status"
        )
    
    return ApiResponse(
        status="success",
        message="Slot marked as completed"
    )
