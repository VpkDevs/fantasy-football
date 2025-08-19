from sqlmodel import Session, select
from typing import List, Optional, Dict, Any
from .models import User, League, Player, DraftPick, Position, ScoringType
from .espn_client import ESPNClient
from .database import engine
from .cache import (
    cache_manager,
    cache_key_for_league,
    cache_key_for_players,
    cache_key_for_espn_data,
    get_cached_or_fetch,
    invalidate_league_cache,
    CACHE_TTL
)
import logging

logger = logging.getLogger(__name__)

class LeagueService:
    """Service for league-related operations"""
    
    def __init__(self):
        self.espn_client = ESPNClient()
    
    def create_or_update_league(self, external_id: str, user_id: int, season: int = 2024) -> Optional[League]:
        """Create or update a league from ESPN data"""
        try:
            # Try to get league data from cache first
            cache_key = cache_key_for_espn_data(external_id, "league_info")

            def fetch_league_data():
                return self.espn_client.get_league_info(external_id, season)

            league_data = get_cached_or_fetch(
                cache_key,
                fetch_league_data,
                ttl=CACHE_TTL["espn_data"]
            )

            if not league_data:
                return None
            
            with Session(engine) as session:
                # Check if league already exists
                existing_league = session.exec(
                    select(League).where(League.external_id == external_id)
                ).first()
                
                if existing_league:
                    # Update existing league
                    existing_league.name = league_data["name"]
                    existing_league.scoring_type = league_data["scoring_type"]
                    existing_league.roster_dict = league_data["roster_settings"]
                    existing_league.teams_count = league_data["size"]
                    existing_league.current_week = league_data["current_week"]
                    existing_league.season = league_data["season"]
                    
                    session.add(existing_league)
                    session.commit()
                    session.refresh(existing_league)

                    # Invalidate cache for this league
                    invalidate_league_cache(existing_league.id)

                    return existing_league
                else:
                    # Create new league
                    new_league = League(
                        external_id=external_id,
                        name=league_data["name"],
                        platform="espn",
                        scoring_type=league_data["scoring_type"],
                        roster_dict=league_data["roster_settings"],
                        teams_count=league_data["size"],
                        current_week=league_data["current_week"],
                        season=league_data["season"],
                        owner_id=user_id
                    )
                    
                    session.add(new_league)
                    session.commit()
                    session.refresh(new_league)

                    # Cache the new league
                    cache_manager.set(
                        cache_key_for_league(new_league.id, "info"),
                        new_league,
                        ttl=CACHE_TTL["league_info"]
                    )

                    return new_league
                    
        except Exception as e:
            logger.error(f"Error creating/updating league {external_id}: {e}")
            return None
    
    def get_league_by_id(self, league_id: int) -> Optional[League]:
        """Get league by internal ID"""
        with Session(engine) as session:
            return session.get(League, league_id)

    def get_leagues_by_user(self, user_id: int) -> List[League]:
        """Get all leagues for a user"""
        with Session(engine) as session:
            return session.exec(
                select(League).where(League.owner_id == user_id)
            ).all()

class PlayerService:
    """Service for player-related operations"""
    
    def __init__(self):
        self.espn_client = ESPNClient()
    
    def sync_league_players(self, league_id: int) -> bool:
        """Sync players for a specific league"""
        try:
            with Session(engine) as session:
                league = session.get(League, league_id)
                if not league:
                    return False
                
                # Fetch players from ESPN
                players_data = self.espn_client.get_players(league.external_id, league.season)
                
                for player_data in players_data:
                    # Check if player already exists
                    existing_player = session.exec(
                        select(Player).where(
                            Player.external_id == player_data["external_id"],
                            Player.league_id == league_id
                        )
                    ).first()
                    
                    if existing_player:
                        # Update existing player
                        self._update_player_from_data(existing_player, player_data)
                    else:
                        # Create new player
                        new_player = self._create_player_from_data(player_data, league_id)
                        session.add(new_player)
                
                session.commit()

                # Invalidate player cache for this league
                invalidate_league_cache(league_id)

                return True
                
        except Exception as e:
            logger.error(f"Error syncing players for league {league_id}: {e}")
            return False
    
    def get_available_players(self, league_id: int, position: Optional[Position] = None) -> List[Player]:
        """Get available players for a league"""
        # Create cache key
        cache_key = cache_key_for_players(
            league_id,
            position.value if position else "all",
            available_only=True
        )

        def fetch_players():
            with Session(engine) as session:
                query = select(Player).where(
                    Player.league_id == league_id,
                    Player.is_available == True
                )

                if position:
                    query = query.where(Player.position == position)

                return session.exec(query.order_by(Player.adp)).all()

        return get_cached_or_fetch(
            cache_key,
            fetch_players,
            ttl=CACHE_TTL["players"]
        )

    def get_top_players_by_position(self, league_id: int, position: Position, limit: int = 20) -> List[Player]:
        """Get top players by position"""
        with Session(engine) as session:
            return session.exec(
                select(Player).where(
                    Player.league_id == league_id,
                    Player.position == position
                ).order_by(Player.season_projection.desc()).limit(limit)
            ).all()
    
    def _create_player_from_data(self, player_data: Dict[str, Any], league_id: int) -> Player:
        """Create a Player object from ESPN data"""
        return Player(
            external_id=player_data["external_id"],
            name=player_data["name"],
            team=player_data["team"],
            position=player_data["position"],
            bye_week=player_data.get("bye_week"),
            adp=player_data.get("adp"),
            season_projection=player_data.get("season_projection"),
            ownership_percentage=player_data.get("ownership_percentage"),
            league_id=league_id
        )
    
    def _update_player_from_data(self, player: Player, player_data: Dict[str, Any]):
        """Update a Player object with new data"""
        player.name = player_data["name"]
        player.team = player_data["team"]
        player.position = player_data["position"]
        player.bye_week = player_data.get("bye_week")
        player.adp = player_data.get("adp")
        player.season_projection = player_data.get("season_projection")
        player.ownership_percentage = player_data.get("ownership_percentage")

class DraftService:
    """Service for draft-related operations"""
    
    def __init__(self):
        self.espn_client = ESPNClient()
    
    def sync_draft_picks(self, league_id: int) -> bool:
        """Sync draft picks for a league"""
        try:
            with Session(engine) as session:
                league = session.get(League, league_id)
                if not league:
                    return False
                
                # Fetch draft data from ESPN
                draft_data = self.espn_client.get_draft_info(league.external_id, league.season)
                if not draft_data or not draft_data.get("drafted"):
                    return False
                
                # Clear existing draft picks
                existing_picks = session.exec(
                    select(DraftPick).where(DraftPick.league_id == league_id)
                ).all()
                
                for pick in existing_picks:
                    session.delete(pick)
                
                # Add new draft picks
                for pick_data in draft_data["picks"]:
                    # Find the player
                    player = session.exec(
                        select(Player).where(
                            Player.external_id == pick_data["player_id"],
                            Player.league_id == league_id
                        )
                    ).first()
                    
                    if player:
                        draft_pick = DraftPick(
                            overall_pick=pick_data["overall_pick"],
                            round_number=pick_data["round_number"],
                            pick_in_round=pick_data["pick_in_round"],
                            team_index=pick_data["team_index"],
                            league_id=league_id,
                            player_id=player.id
                        )
                        session.add(draft_pick)
                        
                        # Mark player as unavailable
                        player.is_available = False
                
                session.commit()
                return True
                
        except Exception as e:
            logger.error(f"Error syncing draft picks for league {league_id}: {e}")
            return False
    
    def get_draft_picks(self, league_id: int) -> List[DraftPick]:
        """Get all draft picks for a league"""
        with Session(engine) as session:
            return session.exec(
                select(DraftPick).where(DraftPick.league_id == league_id)
                .order_by(DraftPick.overall_pick)
            ).all()

class UserService:
    """Service for user-related operations"""
    
    def create_user(self, email: str, name: str, espn_user_id: Optional[str] = None) -> User:
        """Create a new user"""
        with Session(engine) as session:
            user = User(
                email=email,
                name=name,
                espn_user_id=espn_user_id
            )
            session.add(user)
            session.commit()
            session.refresh(user)
            return user

    def get_user_by_email(self, email: str) -> Optional[User]:
        """Get user by email"""
        with Session(engine) as session:
            return session.exec(
                select(User).where(User.email == email)
            ).first()

    def get_user_by_id(self, user_id: int) -> Optional[User]:
        """Get user by ID"""
        with Session(engine) as session:
            return session.get(User, user_id)
