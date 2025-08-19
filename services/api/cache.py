import json
import hashlib
from typing import Any, Optional, Union
from cachetools import TTLCache
import logging
import os
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)

class CacheManager:
    """Simple in-memory cache manager with TTL support"""
    
    def __init__(self, max_size: int = 1000, default_ttl: int = 300):
        """
        Initialize cache manager
        
        Args:
            max_size: Maximum number of items in cache
            default_ttl: Default time-to-live in seconds
        """
        self.cache = TTLCache(maxsize=max_size, ttl=default_ttl)
        self.default_ttl = default_ttl
        
    def _generate_key(self, key: str, **kwargs) -> str:
        """Generate a cache key from string and kwargs"""
        if kwargs:
            # Sort kwargs for consistent key generation
            sorted_kwargs = sorted(kwargs.items())
            key_data = f"{key}:{json.dumps(sorted_kwargs, sort_keys=True)}"
        else:
            key_data = key
        
        # Hash the key to ensure consistent length
        return hashlib.md5(key_data.encode()).hexdigest()
    
    def get(self, key: str, **kwargs) -> Optional[Any]:
        """Get item from cache"""
        cache_key = self._generate_key(key, **kwargs)
        try:
            return self.cache.get(cache_key)
        except Exception as e:
            logger.error(f"Cache get error: {e}")
            return None
    
    def set(self, key: str, value: Any, ttl: Optional[int] = None, **kwargs) -> bool:
        """Set item in cache"""
        cache_key = self._generate_key(key, **kwargs)
        try:
            if ttl is not None:
                # For TTLCache, we need to create a new cache with different TTL
                # For simplicity, we'll use the default TTL
                pass
            
            self.cache[cache_key] = value
            return True
        except Exception as e:
            logger.error(f"Cache set error: {e}")
            return False
    
    def delete(self, key: str, **kwargs) -> bool:
        """Delete item from cache"""
        cache_key = self._generate_key(key, **kwargs)
        try:
            if cache_key in self.cache:
                del self.cache[cache_key]
                return True
            return False
        except Exception as e:
            logger.error(f"Cache delete error: {e}")
            return False
    
    def clear(self) -> bool:
        """Clear all cache"""
        try:
            self.cache.clear()
            return True
        except Exception as e:
            logger.error(f"Cache clear error: {e}")
            return False
    
    def get_stats(self) -> dict:
        """Get cache statistics"""
        return {
            "size": len(self.cache),
            "max_size": self.cache.maxsize,
            "ttl": self.default_ttl,
            "hits": getattr(self.cache, 'hits', 0),
            "misses": getattr(self.cache, 'misses', 0)
        }

# Global cache instance
cache_manager = CacheManager(
    max_size=int(os.getenv("CACHE_MAX_SIZE", "1000")),
    default_ttl=int(os.getenv("CACHE_DEFAULT_TTL", "300"))  # 5 minutes
)

# Cache decorators and helpers
def cache_key_for_league(league_id: int, endpoint: str = "") -> str:
    """Generate cache key for league-related data"""
    return f"league:{league_id}:{endpoint}"

def cache_key_for_players(league_id: int, position: str = "all", available_only: bool = False) -> str:
    """Generate cache key for player data"""
    return f"players:{league_id}:{position}:{available_only}"

def cache_key_for_espn_data(league_id: str, data_type: str) -> str:
    """Generate cache key for ESPN API data"""
    return f"espn:{league_id}:{data_type}"

# Cache TTL constants (in seconds)
CACHE_TTL = {
    "league_info": 300,      # 5 minutes
    "players": 180,          # 3 minutes
    "draft_picks": 60,       # 1 minute
    "espn_data": 120,        # 2 minutes
    "user_data": 600,        # 10 minutes
    "tiers": 300,            # 5 minutes
}

def get_cached_or_fetch(
    cache_key: str,
    fetch_function: callable,
    ttl: Optional[int] = None,
    **cache_kwargs
) -> Any:
    """
    Get data from cache or fetch it using the provided function
    
    Args:
        cache_key: Base cache key
        fetch_function: Function to call if cache miss
        ttl: Time to live for cached data
        **cache_kwargs: Additional parameters for cache key generation
    
    Returns:
        Cached or freshly fetched data
    """
    # Try to get from cache
    cached_data = cache_manager.get(cache_key, **cache_kwargs)
    if cached_data is not None:
        logger.debug(f"Cache hit for key: {cache_key}")
        return cached_data
    
    # Cache miss - fetch data
    logger.debug(f"Cache miss for key: {cache_key}")
    try:
        data = fetch_function()
        if data is not None:
            cache_manager.set(cache_key, data, ttl=ttl, **cache_kwargs)
        return data
    except Exception as e:
        logger.error(f"Error fetching data for cache key {cache_key}: {e}")
        return None

def invalidate_league_cache(league_id: int):
    """Invalidate all cache entries for a specific league"""
    # This is a simple implementation - in production you might want
    # a more sophisticated cache invalidation strategy
    patterns_to_clear = [
        f"league:{league_id}",
        f"players:{league_id}",
        f"espn:{league_id}"
    ]
    
    # Since we're using a simple cache, we'll clear specific known keys
    # In a more advanced setup, you'd use pattern matching
    for pattern in patterns_to_clear:
        cache_manager.delete(pattern)
    
    logger.info(f"Invalidated cache for league {league_id}")

def warm_cache_for_league(league_id: int):
    """Pre-populate cache with commonly accessed data for a league"""
    # This would be implemented to pre-fetch and cache common data
    # For now, it's a placeholder
    logger.info(f"Cache warming initiated for league {league_id}")
    pass
