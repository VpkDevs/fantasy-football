from sqlmodel import SQLModel, Field, Relationship
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum
import json

class Position(str, Enum):
    QB = "QB"
    RB = "RB"
    WR = "WR"
    TE = "TE"
    K = "K"
    DST = "DST"

class ScoringType(str, Enum):
    STANDARD = "standard"
    HALF_PPR = "half_ppr"
    PPR = "ppr"

# User model
class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(unique=True, index=True)
    name: str
    espn_user_id: Optional[str] = None
    yahoo_user_id: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    # Relationships
    leagues: List["League"] = Relationship(back_populates="owner")

# League model
class League(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    external_id: str = Field(unique=True, index=True)  # ESPN/Yahoo league ID
    name: str
    platform: str  # "espn" or "yahoo"
    scoring_type: ScoringType = Field(default=ScoringType.PPR)
    roster_settings: str = Field(default='{"QB":1,"RB":2,"WR":2,"TE":1,"K":1,"DST":1}')  # JSON string
    bench_slots: int = Field(default=6)
    teams_count: int = Field(default=12)
    current_week: int = Field(default=1)
    season: int = Field(default=2024)
    is_active: bool = Field(default=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    # Foreign keys
    owner_id: Optional[int] = Field(default=None, foreign_key="user.id")
    
    # Relationships
    owner: Optional[User] = Relationship(back_populates="leagues")
    players: List["Player"] = Relationship(back_populates="league")
    draft_picks: List["DraftPick"] = Relationship(back_populates="league")
    
    @property
    def roster_dict(self) -> Dict[str, int]:
        return json.loads(self.roster_settings)
    
    @roster_dict.setter
    def roster_dict(self, value: Dict[str, int]):
        self.roster_settings = json.dumps(value)

# Player model
class Player(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    external_id: str = Field(index=True)  # ESPN/Yahoo player ID
    name: str = Field(index=True)
    team: str
    position: Position
    bye_week: Optional[int] = None
    adp: Optional[float] = None
    season_projection: Optional[float] = None
    week_projection: Optional[float] = None
    risk_score: Optional[float] = None  # 0-1
    tier: Optional[int] = None
    vorp: Optional[float] = None  # Value Over Replacement Player
    ownership_percentage: Optional[float] = None
    is_available: bool = Field(default=True)
    injury_status: Optional[str] = None  # "healthy", "questionable", "doubtful", "out", "ir"
    news_updated: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    # Foreign keys
    league_id: Optional[int] = Field(default=None, foreign_key="league.id")
    
    # Relationships
    league: Optional[League] = Relationship(back_populates="players")
    draft_picks: List["DraftPick"] = Relationship(back_populates="player")

# Draft Pick model
class DraftPick(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    overall_pick: int
    round_number: int
    pick_in_round: int
    team_index: int  # 0-based team index
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    
    # Foreign keys
    league_id: int = Field(foreign_key="league.id")
    player_id: int = Field(foreign_key="player.id")
    
    # Relationships
    league: League = Relationship(back_populates="draft_picks")
    player: Player = Relationship(back_populates="draft_picks")

# Waiver Claim model
class WaiverClaim(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    team_index: int
    priority: int
    claim_type: str  # "add", "drop", "add_drop"
    status: str = Field(default="pending")  # "pending", "successful", "failed"
    week: int
    created_at: datetime = Field(default_factory=datetime.utcnow)
    processed_at: Optional[datetime] = None
    
    # Foreign keys
    league_id: int = Field(foreign_key="league.id")
    add_player_id: Optional[int] = Field(default=None, foreign_key="player.id")
    drop_player_id: Optional[int] = Field(default=None, foreign_key="player.id")

# Player Stats model for weekly performance tracking
class PlayerStats(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    week: int
    season: int
    fantasy_points: float
    actual_stats: str  # JSON string with detailed stats
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    # Foreign keys
    player_id: int = Field(foreign_key="player.id")
    
    @property
    def stats_dict(self) -> Dict[str, Any]:
        return json.loads(self.actual_stats) if self.actual_stats else {}
    
    @stats_dict.setter
    def stats_dict(self, value: Dict[str, Any]):
        self.actual_stats = json.dumps(value)

# Trade model
class Trade(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    team1_index: int
    team2_index: int
    team1_players: str  # JSON array of player IDs
    team2_players: str  # JSON array of player IDs
    status: str = Field(default="proposed")  # "proposed", "accepted", "rejected", "expired"
    proposed_at: datetime = Field(default_factory=datetime.utcnow)
    resolved_at: Optional[datetime] = None
    
    # Foreign keys
    league_id: int = Field(foreign_key="league.id")
    
    @property
    def team1_player_ids(self) -> List[int]:
        return json.loads(self.team1_players) if self.team1_players else []
    
    @team1_player_ids.setter
    def team1_player_ids(self, value: List[int]):
        self.team1_players = json.dumps(value)
    
    @property
    def team2_player_ids(self) -> List[int]:
        return json.loads(self.team2_players) if self.team2_players else []
    
    @team2_player_ids.setter
    def team2_player_ids(self, value: List[int]):
        self.team2_players = json.dumps(value)
