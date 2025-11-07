from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc, asc, or_, and_
from typing import Optional
import time

from database import get_db
from models import Item
from schemas import ItemResponse, ItemListResponse, QueryParams
from cache import get_cache, set_cache, generate_cache_key

router = APIRouter()


@router.get("/", response_model=ItemListResponse)
async def get_items(
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    sort_by: Optional[str] = Query("id"),
    sort_order: Optional[str] = Query("asc"),
    search: Optional[str] = None,
    category: Optional[str] = None,
    min_price: Optional[float] = Query(None, ge=0),
    max_price: Optional[float] = Query(None, ge=0),
    brand: Optional[str] = None,
    db: Session = Depends(get_db)
):
    start_time = time.time()
    
    # Generate cache key
    cache_key = generate_cache_key(
        page=page,
        page_size=page_size,
        sort_by=sort_by,
        sort_order=sort_order,
        search=search,
        category=category,
        min_price=min_price,
        max_price=max_price,
        brand=brand
    )
    
    # Try to get from cache
    cached_result = await get_cache(cache_key)
    if cached_result:
        elapsed = (time.time() - start_time) * 1000
        print(f"Cache hit: {elapsed:.2f}ms")
        return ItemListResponse(**cached_result)
    
    # Build query
    query = db.query(Item)
    
    # Apply filters
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                Item.name.ilike(search_term),
                Item.description.ilike(search_term),
                Item.sku.ilike(search_term),
                Item.brand.ilike(search_term)
            )
        )
    
    if category:
        query = query.filter(Item.category == category)
    
    if brand:
        query = query.filter(Item.brand.ilike(f"%{brand}%"))
    
    if min_price is not None:
        query = query.filter(Item.price >= min_price)
    
    if max_price is not None:
        query = query.filter(Item.price <= max_price)
    
    # Get total count (before pagination)
    total = query.count()
    
    # Apply sorting
    valid_sort_fields = ['id', 'name', 'price', 'stock', 'category', 'brand', 'created_at']
    sort_field = sort_by if sort_by in valid_sort_fields else 'id'
    sort_column = getattr(Item, sort_field)
    
    if sort_order == "desc":
        query = query.order_by(desc(sort_column))
    else:
        query = query.order_by(asc(sort_column))
    
    # Apply pagination
    offset = (page - 1) * page_size
    items = query.offset(offset).limit(page_size).all()
    
    # Calculate total pages
    total_pages = (total + page_size - 1) // page_size
    
    # Build response
    response_data = {
        "items": [ItemResponse.model_validate(item) for item in items],
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages
    }
    
    # Cache the result
    await set_cache(cache_key, {
        "items": [item.model_dump() for item in response_data["items"]],
        "total": response_data["total"],
        "page": response_data["page"],
        "page_size": response_data["page_size"],
        "total_pages": response_data["total_pages"]
    })
    
    elapsed = (time.time() - start_time) * 1000
    print(f"DB query: {elapsed:.2f}ms")
    
    return ItemListResponse(**response_data)


@router.get("/{item_id}", response_model=ItemResponse)
async def get_item(item_id: int, db: Session = Depends(get_db)):
    start_time = time.time()
    
    # Try cache first
    cache_key = f"cache:item:{item_id}"
    cached_item = await get_cache(cache_key)
    if cached_item:
        elapsed = (time.time() - start_time) * 1000
        print(f"Cache hit: {elapsed:.2f}ms")
        return ItemResponse(**cached_item)
    
    # Query database
    item = db.query(Item).filter(Item.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    
    item_response = ItemResponse.model_validate(item)
    
    # Cache the result
    await set_cache(cache_key, item_response.model_dump(), expire=600)
    
    elapsed = (time.time() - start_time) * 1000
    print(f"DB query: {elapsed:.2f}ms")
    
    return item_response


@router.get("/meta/categories")
async def get_categories(db: Session = Depends(get_db)):
    """Get distinct categories for filtering"""
    cache_key = "cache:categories"
    cached = await get_cache(cache_key)
    if cached:
        return cached
    
    categories = db.query(Item.category).distinct().all()
    result = [cat[0] for cat in categories]
    
    await set_cache(cache_key, result, expire=3600)
    return result


@router.get("/meta/brands")
async def get_brands(db: Session = Depends(get_db)):
    """Get distinct brands for filtering"""
    cache_key = "cache:brands"
    cached = await get_cache(cache_key)
    if cached:
        return cached
    
    brands = db.query(Item.brand).distinct().filter(Item.brand.isnot(None)).all()
    result = [brand[0] for brand in brands]
    
    await set_cache(cache_key, result, expire=3600)
    return result

