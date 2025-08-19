from fastapi import APIRouter, HTTPException, Depends, Request
from sqlmodel import Session
from typing import List
from ..schemas import LeagueSettings
from ..models import League, User
from ..services import LeagueService, UserService
from ..database import get_session
from ..middleware import limiter, validate_league_id
from pydantic import BaseModel

router = APIRouter()
league_service = LeagueService()
user_service = UserService()

class LeagueCreateRequest(BaseModel):
    external_id: str
    user_email: str
    user_name: str
    season: int = 2024

class LeagueResponse(BaseModel):
    id: int
    external_id: str
    name: str
    platform: str
    scoring_type: str
    teams_count: int
    current_week: int
    season: int
    is_active: bool

@router.post("/connect", response_model=LeagueResponse)
@limiter.limit("5/minute")
def connect_league(request_obj: Request, request: LeagueCreateRequest, session: Session = Depends(get_session)):
    """Connect to an ESPN league"""
    # Get or create user
    user = user_service.get_user_by_email(request.user_email)
    if not user:
        user = user_service.create_user(request.user_email, request.user_name)

    # Create or update league
    league = league_service.create_or_update_league(
        request.external_id,
        user.id,
        request.season
    )

    if not league:
        raise HTTPException(status_code=400, detail="Failed to connect to league")

    return LeagueResponse(
        id=league.id,
        external_id=league.external_id,
        name=league.name,
        platform=league.platform,
        scoring_type=league.scoring_type.value,
        teams_count=league.teams_count,
        current_week=league.current_week,
        season=league.season,
        is_active=league.is_active
    )

@router.get("/{league_id}", response_model=LeagueResponse)
@limiter.limit("30/minute")
def get_league(request: Request, league_id: int):
    """Get league by ID"""
    validate_league_id(league_id)

    league = league_service.get_league_by_id(league_id)
    if not league:
        raise HTTPException(status_code=404, detail="League not found")

    return LeagueResponse(
        id=league.id,
        external_id=league.external_id,
        name=league.name,
        platform=league.platform,
        scoring_type=league.scoring_type.value,
        teams_count=league.teams_count,
        current_week=league.current_week,
        season=league.season,
        is_active=league.is_active
    )

@router.get("/user/{user_email}", response_model=List[LeagueResponse])
@limiter.limit("20/minute")
def get_user_leagues(request: Request, user_email: str):
    """Get all leagues for a user"""
    user = user_service.get_user_by_email(user_email)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    leagues = league_service.get_leagues_by_user(user.id)

    return [
        LeagueResponse(
            id=league.id,
            external_id=league.external_id,
            name=league.name,
            platform=league.platform,
            scoring_type=league.scoring_type.value,
            teams_count=league.teams_count,
            current_week=league.current_week,
            season=league.season,
            is_active=league.is_active
        )
        for league in leagues
    ]

@router.post("/{league_id}/sync")
@limiter.limit("10/minute")
def sync_league_data(request: Request, league_id: int):
    """Sync league data from ESPN"""
    validate_league_id(league_id)

    league = league_service.get_league_by_id(league_id)
    if not league:
        raise HTTPException(status_code=404, detail="League not found")

    # This will be expanded to sync players, draft picks, etc.
    return {"message": "League sync initiated", "league_id": league_id}

