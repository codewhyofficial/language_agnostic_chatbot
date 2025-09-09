from fastapi import APIRouter, HTTPException
from typing import List
from .models import Item, ItemCreate, ItemUpdate, ApiResponse

# Create router
router = APIRouter(prefix="/api", tags=["api"])

# In-memory storage for demo purposes
items_db = []
current_id = 1

@router.get("/")
async def api_root():
    return {"message": "SIH2025 API v1.0"}

@router.post("/items", response_model=Item)
async def create_item(item: ItemCreate):
    global current_id
    new_item = Item(
        id=current_id,
        name=item.name,
        description=item.description
    )
    items_db.append(new_item.dict())
    current_id += 1
    return new_item

@router.get("/items", response_model=List[Item])
async def get_items():
    return items_db

@router.get("/items/{item_id}", response_model=Item)
async def get_item(item_id: int):
    for item in items_db:
        if item["id"] == item_id:
            return Item(**item)
    raise HTTPException(status_code=404, detail="Item not found")

@router.put("/items/{item_id}", response_model=Item)
async def update_item(item_id: int, item_update: ItemUpdate):
    for i, item in enumerate(items_db):
        if item["id"] == item_id:
            update_data = item_update.dict(exclude_unset=True)
            updated_item = Item(**{**item, **update_data})
            items_db[i] = updated_item.dict()
            return updated_item
    raise HTTPException(status_code=404, detail="Item not found")

@router.delete("/items/{item_id}", response_model=ApiResponse)
async def delete_item(item_id: int):
    global items_db
    original_length = len(items_db)
    items_db = [item for item in items_db if item["id"] != item_id]
    
    if len(items_db) == original_length:
        raise HTTPException(status_code=404, detail="Item not found")
    
    return ApiResponse(
        status="success",
        message=f"Item {item_id} deleted successfully"
    )
