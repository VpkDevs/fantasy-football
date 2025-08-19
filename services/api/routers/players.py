from fastapi import APIRouter, HTTPException, Depends, Query, Request
from sqlmodel import Session
from typing import List, Optional
from ..schemas import Player as PlayerSchema, Tier
from ..models import Player, Position
from ..services import PlayerService
from ..database import get_session
from ..core.tiers import build_tiers
from ..middleware import limiter, validate_league_id, validate_pagination
from pydantic import BaseModel

router = APIRouter()
player_service = PlayerService()

class PlayerResponse(BaseModel):
    id: int
    external_id: str
    name: str
    team: str
    position: str
    bye_week: Optional[int]
    adp: Optional[float]
    season_projection: Optional[float]
    week_projection: Optional[float]
    risk_score: Optional[float]
    tier: Optional[int]
    vorp: Optional[float]
    ownership_percentage: Optional[float]
    is_available: bool
    injury_status: Optional[str]

@router.get("/league/{league_id}", response_model=List[PlayerResponse])
@limiter.limit("50/minute")
def get_league_players(
    request: Request,
    league_id: int,
    position: Optional[Position] = Query(None),
    available_only: bool = Query(False),
    limit: int = Query(100),
    offset: int = Query(0)
):
    """Get players for a specific league"""
    validate_league_id(league_id)
    limit, offset = validate_pagination(limit, offset)

    if available_only:
        players = player_service.get_available_players(league_id, position)
    else:
        # For now, get available players - we'll expand this later
        players = player_service.get_available_players(league_id, position)

    # Apply pagination
    players = players[offset:offset + limit]

    return [
        PlayerResponse(
            id=player.id,
            external_id=player.external_id,
            name=player.name,
            team=player.team,
            position=player.position.value,
            bye_week=player.bye_week,
            adp=player.adp,
            season_projection=player.season_projection,
            week_projection=player.week_projection,
            risk_score=player.risk_score,
            tier=player.tier,
            vorp=player.vorp,
            ownership_percentage=player.ownership_percentage,
            is_available=player.is_available,
            injury_status=player.injury_status
        )
        for player in players
    ]

@router.get("/league/{league_id}/position/{position}", response_model=List[PlayerResponse])
@limiter.limit("30/minute")
def get_top_players_by_position(request: Request, league_id: int, position: Position, limit: int = Query(20)):
    """Get top players by position for a league"""
    validate_league_id(league_id)
    limit = min(max(1, limit), 100)  # Ensure limit is between 1 and 100

    players = player_service.get_top_players_by_position(league_id, position, limit)

    return [
        PlayerResponse(
            id=player.id,
            external_id=player.external_id,
            name=player.name,
            team=player.team,
            position=player.position.value,
            bye_week=player.bye_week,
            adp=player.adp,
            season_projection=player.season_projection,
            week_projection=player.week_projection,
            risk_score=player.risk_score,
            tier=player.tier,
            vorp=player.vorp,
            ownership_percentage=player.ownership_percentage,
            is_available=player.is_available,
            injury_status=player.injury_status
        )
        for player in players
    ]

@router.post("/league/{league_id}/sync")
@limiter.limit("5/minute")
def sync_league_players(request: Request, league_id: int):
    """Sync players for a league from ESPN"""
    validate_league_id(league_id)

    success = player_service.sync_league_players(league_id)

    if not success:
        raise HTTPException(status_code=400, detail="Failed to sync players")

    return {"message": "Players synced successfully", "league_id": league_id}

@router.get("/league/{league_id}/tiers", response_model=List[Tier])
@limiter.limit("20/minute")
def get_player_tiers(request: Request, league_id: int):
    """Get player tiers for a league"""
    validate_league_id(league_id)

    # Get all players for the league
    players = player_service.get_available_players(league_id)

    # Convert to schema format for tier calculation
    schema_players = [
        PlayerSchema(
            id=player.external_id,
            name=player.name,
            team=player.team,
            position=player.position.value,
            bye_week=player.bye_week,
            adp=player.adp,
            projection=player.season_projection,
            risk=player.risk_score
        )
        for player in players
    ]

    return build_tiers(schema_players)
