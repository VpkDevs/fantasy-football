import time
import logging
from typing import Callable
from fastapi import Request, Response, HTTPException
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
import traceback
import uuid

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Rate limiter setup
limiter = Limiter(key_func=get_remote_address)

class RequestLoggingMiddleware:
    """Middleware for logging requests and responses"""
    
    def __init__(self, app):
        self.app = app
    
    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return
        
        # Generate request ID
        request_id = str(uuid.uuid4())[:8]
        
        # Start timing
        start_time = time.time()
        
        # Create request object
        request = Request(scope, receive)
        
        # Log request
        logger.info(
            f"[{request_id}] {request.method} {request.url.path} - "
            f"Client: {request.client.host if request.client else 'unknown'}"
        )
        
        # Process request
        response_sent = False
        status_code = 500
        
        async def send_wrapper(message):
            nonlocal response_sent, status_code
            if message["type"] == "http.response.start":
                status_code = message["status"]
            elif message["type"] == "http.response.body" and not response_sent:
                response_sent = True
                # Log response
                duration = time.time() - start_time
                logger.info(
                    f"[{request_id}] {status_code} - {duration:.3f}s"
                )
            await send(message)
        
        try:
            await self.app(scope, receive, send_wrapper)
        except Exception as e:
            # Log error
            duration = time.time() - start_time
            logger.error(
                f"[{request_id}] ERROR - {duration:.3f}s - {str(e)}"
            )
            raise

class ErrorHandlingMiddleware:
    """Middleware for handling exceptions and returning consistent error responses"""
    
    def __init__(self, app):
        self.app = app
    
    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return
        
        try:
            await self.app(scope, receive, send)
        except HTTPException:
            # Let FastAPI handle HTTP exceptions
            raise
        except Exception as e:
            # Handle unexpected exceptions
            logger.error(f"Unhandled exception: {str(e)}\n{traceback.format_exc()}")
            
            # Create error response
            response = JSONResponse(
                status_code=500,
                content={
                    "error": "Internal Server Error",
                    "message": "An unexpected error occurred",
                    "type": "internal_error"
                }
            )
            
            await response(scope, receive, send)

def create_error_response(status_code: int, error_type: str, message: str, details: dict = None):
    """Create a standardized error response"""
    content = {
        "error": error_type,
        "message": message,
        "status_code": status_code
    }
    
    if details:
        content["details"] = details
    
    return JSONResponse(status_code=status_code, content=content)

# Custom exception handlers
async def validation_exception_handler(request: Request, exc):
    """Handle validation errors"""
    return create_error_response(
        status_code=422,
        error_type="validation_error",
        message="Invalid input data",
        details={"errors": exc.errors()} if hasattr(exc, 'errors') else None
    )

async def http_exception_handler(request: Request, exc: HTTPException):
    """Handle HTTP exceptions"""
    return create_error_response(
        status_code=exc.status_code,
        error_type="http_error",
        message=exc.detail
    )

async def rate_limit_handler(request: Request, exc: RateLimitExceeded):
    """Handle rate limit exceeded"""
    return create_error_response(
        status_code=429,
        error_type="rate_limit_exceeded",
        message="Too many requests. Please try again later.",
        details={
            "retry_after": exc.retry_after,
            "limit": str(exc.detail)
        }
    )

# Request validation helpers
def validate_league_id(league_id: int):
    """Validate league ID"""
    if league_id <= 0:
        raise HTTPException(
            status_code=400,
            detail="League ID must be a positive integer"
        )

def validate_player_id(player_id: int):
    """Validate player ID"""
    if player_id <= 0:
        raise HTTPException(
            status_code=400,
            detail="Player ID must be a positive integer"
        )

def validate_pagination(limit: int = 100, offset: int = 0):
    """Validate pagination parameters"""
    if limit <= 0 or limit > 1000:
        raise HTTPException(
            status_code=400,
            detail="Limit must be between 1 and 1000"
        )
    
    if offset < 0:
        raise HTTPException(
            status_code=400,
            detail="Offset must be non-negative"
        )
    
    return limit, offset
