from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db, engine, Base
from models import Item
from faker import Faker
import random

router = APIRouter()
fake = Faker()


@router.post("/generate/{count}")
async def seed_database(count: int = 100000, db: Session = Depends(get_db)):
    """
    Generate and seed the database with realistic records.
    Default: 100,000 records
    """
    if count < 1 or count > 500000:
        raise HTTPException(status_code=400, detail="Count must be between 1 and 500,000")
    
    # Clear existing data
    db.query(Item).delete()
    db.commit()
    
    # Reset Faker unique generator
    fake.unique.clear()
    
    # Categories for realistic data
    categories = [
        "Electronics", "Clothing", "Books", "Home & Garden", "Sports",
        "Toys", "Automotive", "Health & Beauty", "Food & Beverages",
        "Furniture", "Jewelry", "Pet Supplies", "Office Supplies",
        "Musical Instruments", "Gaming"
    ]
    
    # Brands by category
    brands_by_category = {
        "Electronics": ["TechCorp", "DigiMax", "ElectroPro", "SmartDev", "InnovateTech"],
        "Clothing": ["StyleCo", "FashionHub", "UrbanWear", "ClassicApparel", "TrendSet"],
        "Books": ["BookHouse", "LiteraryPress", "ReadMore", "StoryTeller", "KnowledgeBase"],
        "Home & Garden": ["HomePro", "GardenMax", "LivingSpace", "DecorCo", "GreenThumb"],
        "Sports": ["SportMax", "ActiveWear", "FitPro", "AthleticCo", "PerformancePlus"],
    }
    
    # Batch insert for performance
    batch_size = 1000
    items = []
    
    print(f"Generating {count} items...")
    
    for i in range(count):
        category = random.choice(categories)
        brand_options = brands_by_category.get(category, ["GenericBrand", "StandardCo", "PremiumBrand"])
        brand = random.choice(brand_options) if random.random() > 0.1 else None
        
        item = Item(
            name=fake.catch_phrase() if category == "Electronics" else fake.bs() if category == "Books" else fake.word().capitalize() + " " + fake.word().capitalize(),
            category=category,
            description=fake.text(max_nb_chars=200),
            price=round(random.uniform(5.99, 9999.99), 2),
            stock=random.randint(0, 1000),
            sku=f"{category[:3].upper()}-{fake.unique.numerify('####-####')}",
            brand=brand
        )
        items.append(item)
        
        # Batch insert
        if len(items) >= batch_size:
            db.bulk_save_objects(items)
            db.commit()
            items = []
            print(f"Inserted {min((i + 1), count)}/{count} items...")
    
    # Insert remaining items
    if items:
        db.bulk_save_objects(items)
        db.commit()
    
    # Update sequences
    from sqlalchemy import text
    db.execute(text("SELECT setval('items_id_seq', (SELECT MAX(id) FROM items))"))
    db.commit()
    
    total_count = db.query(Item).count()
    
    return {
        "message": f"Successfully generated {total_count} items",
        "total": total_count
    }


@router.delete("/clear")
async def clear_database(db: Session = Depends(get_db)):
    """Clear all items from the database"""
    db.query(Item).delete()
    db.commit()
    return {"message": "Database cleared successfully"}

