from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Literal

Position = Literal["QB", "RB", "WR", "TE", "K", "DST"]
ScoringType = Literal["standard", "half_ppr", "ppr"]

class LeagueSettings(BaseModel):
    league_id: str
    name: str
    scoring: ScoringType = "ppr"
    roster: Dict[Position, int] = Field(default_factory=lambda: {"QB":1,"RB":2,"WR":2,"TE":1,"K":1,"DST":1})
    bench_slots: int = 6

class Player(BaseModel):
    id: str
    name: str
    team: str
    position: Position
    bye_week: Optional[int] = None
    adp: Optional[float] = None
    projection: Optional[float] = None  # season projection points
    risk: Optional[float] = None  # 0-1

class PlayerWithTier(Player):
    tier: Optional[int]

class DraftPick(BaseModel):
    overall: int
    team_index: int
    player_id: str

class DraftState(BaseModel):
    league_id: str
    teams: int
    rounds: int
    picks: List[DraftPick] = Field(default_factory=list)

class SuggestionRequest(BaseModel):
    league_id: str
    team_index: int
    draft_state: DraftState

class TradeProposal(BaseModel):
    give_player_ids: List[str]
    get_player_ids: List[str]

class WaiverCandidate(BaseModel):
    player_id: str
    score: float

class VORPResult(BaseModel):
    player_id: str
    value: float

class Tier(BaseModel):
    position: Position
    tier: int
    player_ids: List[str]

class SimulationConfig(BaseModel):
    teams: int
    rounds: int
    scoring: ScoringType = "ppr"
    roster: Dict[Position, int] = Field(default_factory=lambda: {"QB":1,"RB":2,"WR":2,"TE":1,"K":1,"DST":1})
    seed: Optional[int] = None

