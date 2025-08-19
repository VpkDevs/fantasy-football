from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from contextlib import asynccontextmanager
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware

from .routers import league, players, draft, simulate, rankings
from .database import create_db_and_tables
from .middleware import (
    RequestLoggingMiddleware,
    ErrorHandlingMiddleware,
    limiter,
    validation_exception_handler,
    http_exception_handler,
    rate_limit_handler
)
from .cache import cache_manager
import logging

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Starting Fantasy Football API...")
    create_db_and_tables()
    logger.info("Database initialized")
    logger.info(f"Cache initialized with max size: {cache_manager.cache.maxsize}")
    yield
    # Shutdown
    logger.info("Shutting down Fantasy Football API...")
    cache_manager.clear()

app = FastAPI(
    title="Fantasy Football API",
    version="0.2.0",
    description="A comprehensive fantasy football assistant API",
    lifespan=lifespan
)

# Add middleware (order matters!)
app.add_middleware(RequestLoggingMiddleware)
app.add_middleware(ErrorHandlingMiddleware)
app.add_middleware(SlowAPIMiddleware)

# CORS middleware - permissive for MVP; tighten in production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Add rate limiter state
app.state.limiter = limiter

# Exception handlers
app.add_exception_handler(RequestValidationError, validation_exception_handler)
app.add_exception_handler(HTTPException, http_exception_handler)
app.add_exception_handler(RateLimitExceeded, rate_limit_handler)

@app.get("/health")
@limiter.limit("10/minute")
def health(request: Request):
    """Health check endpoint with basic system info"""
    cache_stats = cache_manager.get_stats()
    return {
        "status": "ok",
        "version": "0.2.0",
        "cache": cache_stats,
        "timestamp": "2024-08-15T00:00:00Z"
    }

@app.get("/cache/stats")
@limiter.limit("5/minute")
def cache_stats(request: Request):
    """Get cache statistics"""
    return cache_manager.get_stats()

@app.post("/cache/clear")
@limiter.limit("2/minute")
def clear_cache(request: Request):
    """Clear all cache (admin endpoint)"""
    success = cache_manager.clear()
    return {"success": success, "message": "Cache cleared" if success else "Failed to clear cache"}

# Include routers
app.include_router(league.router, prefix="/league", tags=["league"])
app.include_router(players.router, prefix="/players", tags=["players"])
app.include_router(draft.router, prefix="/draft", tags=["draft"])
app.include_router(simulate.router, prefix="/simulate", tags=["simulate"])
app.include_router(rankings.router, prefix="/rankings", tags=["rankings"])

