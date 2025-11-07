import redis.asyncio as redis
import json
import os
from typing import Optional, Any

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")

class RedisClient:
    def __init__(self):
        self.client: Optional[redis.Redis] = None
    
    async def connect(self):
        """Initialize Redis connection"""
        self.client = redis.from_url(REDIS_URL, encoding="utf-8", decode_responses=True)
    
    async def disconnect(self):
        """Close Redis connection"""
        if self.client:
            await self.client.close()

redis_client = RedisClient()


async def get_cache(key: str) -> Optional[Any]:
    """Get value from cache"""
    try:
        if not redis_client.client:
            return None
        value = await redis_client.client.get(key)
        if value:
            return json.loads(value)
        return None
    except Exception as e:
        print(f"Cache get error: {e}")
        return None


async def set_cache(key: str, value: Any, expire: int = 300) -> bool:
    """Set value in cache with expiration (default 5 minutes)"""
    try:
        if not redis_client.client:
            return False
        await redis_client.client.setex(key, expire, json.dumps(value, default=str))
        return True
    except Exception as e:
        print(f"Cache set error: {e}")
        return False


async def delete_cache(pattern: str) -> int:
    """Delete cache keys matching pattern"""
    try:
        if not redis_client.client:
            return 0
        keys = await redis_client.client.keys(pattern)
        if keys:
            return await redis_client.client.delete(*keys)
        return 0
    except Exception as e:
        print(f"Cache delete error: {e}")
        return 0


def generate_cache_key(**kwargs) -> str:
    """Generate cache key from query parameters"""
    parts = [f"{k}:{v}" for k, v in sorted(kwargs.items()) if v is not None]
    return f"cache:items:{':'.join(parts)}"

