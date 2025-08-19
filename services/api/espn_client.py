import requests
from typing import Dict, List, Optional, Any
import os
from dotenv import load_dotenv
from .models import Position, ScoringType
import logging

load_dotenv()

logger = logging.getLogger(__name__)

class ESPNClient:
    """Client for ESPN Fantasy Football API"""
    
    def __init__(self):
        self.base_url = os.getenv("ESPN_API_BASE_URL", "https://fantasy.espn.com/apis/v3/games/ffl")
        self.session = requests.Session()
        
    def get_league_info(self, league_id: str, season: int = 2024) -> Optional[Dict[str, Any]]:
        """Get league information from ESPN"""
        try:
            url = f"{self.base_url}/seasons/{season}/segments/0/leagues/{league_id}"
            params = {
                "view": ["mSettings", "mTeam", "mRoster"]
            }
            
            response = self.session.get(url, params=params)
            response.raise_for_status()
            
            data = response.json()
            return self._parse_league_info(data)
            
        except requests.RequestException as e:
            logger.error(f"Error fetching league info for {league_id}: {e}")
            return None
    
    def get_players(self, league_id: str, season: int = 2024) -> List[Dict[str, Any]]:
        """Get all players from ESPN"""
        try:
            url = f"{self.base_url}/seasons/{season}/segments/0/leagues/{league_id}"
            params = {
                "view": ["kona_player_info"]
            }
            
            response = self.session.get(url, params=params)
            response.raise_for_status()
            
            data = response.json()
            return self._parse_players(data.get("players", []))
            
        except requests.RequestException as e:
            logger.error(f"Error fetching players for league {league_id}: {e}")
            return []
    
    def get_draft_info(self, league_id: str, season: int = 2024) -> Optional[Dict[str, Any]]:
        """Get draft information from ESPN"""
        try:
            url = f"{self.base_url}/seasons/{season}/segments/0/leagues/{league_id}"
            params = {
                "view": ["mDraftDetail"]
            }
            
            response = self.session.get(url, params=params)
            response.raise_for_status()
            
            data = response.json()
            return self._parse_draft_info(data)
            
        except requests.RequestException as e:
            logger.error(f"Error fetching draft info for {league_id}: {e}")
            return None
    
    def get_free_agents(self, league_id: str, season: int = 2024, size: int = 50) -> List[Dict[str, Any]]:
        """Get free agents from ESPN"""
        try:
            url = f"{self.base_url}/seasons/{season}/players"
            params = {
                "scoringPeriodId": 0,
                "sortPercOwned": {
                    "sortAsc": False,
                    "sortPriority": 1
                },
                "sortDraftRanks": {
                    "sortPriority": 100,
                    "sortAsc": True,
                    "value": "STANDARD"
                },
                "filterStatus": {
                    "value": ["FREEAGENT", "WAIVERS"]
                },
                "filterSlotIds": {
                    "value": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 23, 24]
                },
                "useFullProjectionTable": {
                    "value": True
                },
                "sortAppliedStatTotal": {
                    "sortAsc": False,
                    "sortPriority": 3,
                    "value": "102024"
                },
                "limit": size,
                "offset": 0
            }
            
            response = self.session.get(url, params=params)
            response.raise_for_status()
            
            data = response.json()
            return self._parse_players(data.get("players", []))
            
        except requests.RequestException as e:
            logger.error(f"Error fetching free agents: {e}")
            return []
    
    def _parse_league_info(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Parse league information from ESPN response"""
        settings = data.get("settings", {})
        
        return {
            "id": str(data.get("id", "")),
            "name": settings.get("name", ""),
            "size": settings.get("size", 12),
            "scoring_type": self._get_scoring_type(settings),
            "roster_settings": self._get_roster_settings(settings),
            "current_week": data.get("scoringPeriodId", 1),
            "season": data.get("seasonId", 2024)
        }
    
    def _parse_players(self, players_data: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Parse players from ESPN response"""
        parsed_players = []
        
        for player_data in players_data:
            player = player_data.get("player", {})
            if not player:
                continue
                
            parsed_player = {
                "external_id": str(player.get("id", "")),
                "name": player.get("fullName", ""),
                "team": self._get_team_abbr(player.get("proTeamId", 0)),
                "position": self._get_position(player.get("defaultPositionId", 0)),
                "bye_week": player.get("proTeamId", 0),  # This needs proper mapping
                "ownership_percentage": player.get("ownership", {}).get("percentOwned", 0.0),
                "season_projection": self._get_season_projection(player),
                "adp": player.get("draftRanksByRankType", {}).get("STANDARD", {}).get("auctionValue", 0.0)
            }
            
            parsed_players.append(parsed_player)
        
        return parsed_players
    
    def _parse_draft_info(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Parse draft information from ESPN response"""
        draft_detail = data.get("draftDetail", {})
        
        return {
            "drafted": draft_detail.get("drafted", False),
            "picks": self._parse_draft_picks(draft_detail.get("picks", []))
        }
    
    def _parse_draft_picks(self, picks_data: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Parse draft picks from ESPN response"""
        picks = []
        
        for pick_data in picks_data:
            pick = {
                "overall_pick": pick_data.get("overallPickNumber", 0),
                "round_number": pick_data.get("roundId", 0),
                "pick_in_round": pick_data.get("roundPickNumber", 0),
                "team_index": pick_data.get("teamId", 0) - 1,  # Convert to 0-based
                "player_id": str(pick_data.get("playerId", ""))
            }
            picks.append(pick)
        
        return picks
    
    def _get_scoring_type(self, settings: Dict[str, Any]) -> ScoringType:
        """Determine scoring type from settings"""
        scoring_items = settings.get("scoringSettings", {}).get("scoringItems", [])
        
        for item in scoring_items:
            if item.get("statId") == 53:  # Reception points
                points = item.get("points", 0)
                if points == 1.0:
                    return ScoringType.PPR
                elif points == 0.5:
                    return ScoringType.HALF_PPR
        
        return ScoringType.STANDARD
    
    def _get_roster_settings(self, settings: Dict[str, Any]) -> Dict[str, int]:
        """Get roster settings from league settings"""
        roster_map = settings.get("rosterSettings", {}).get("lineupSlotCounts", {})
        
        # ESPN slot ID to position mapping
        slot_mapping = {
            0: "QB",
            2: "RB", 
            4: "WR",
            6: "TE",
            16: "DST",
            17: "K"
        }
        
        roster_settings = {}
        for slot_id, count in roster_map.items():
            position = slot_mapping.get(int(slot_id))
            if position:
                roster_settings[position] = count
        
        return roster_settings
    
    def _get_position(self, position_id: int) -> Position:
        """Convert ESPN position ID to Position enum"""
        position_mapping = {
            1: Position.QB,
            2: Position.RB,
            3: Position.WR,
            4: Position.TE,
            5: Position.K,
            16: Position.DST
        }
        
        return position_mapping.get(position_id, Position.RB)
    
    def _get_team_abbr(self, team_id: int) -> str:
        """Get team abbreviation from ESPN team ID"""
        # This is a simplified mapping - in production you'd want the full mapping
        team_mapping = {
            1: "ATL", 2: "BUF", 3: "CHI", 4: "CIN", 5: "CLE", 6: "DAL",
            7: "DEN", 8: "DET", 9: "GB", 10: "TEN", 11: "IND", 12: "KC",
            13: "LV", 14: "LAR", 15: "MIA", 16: "MIN", 17: "NE", 18: "NO",
            19: "NYG", 20: "NYJ", 21: "PHI", 22: "ARI", 23: "PIT", 24: "LAC",
            25: "SF", 26: "SEA", 27: "TB", 28: "WAS", 29: "CAR", 30: "JAX",
            33: "BAL", 34: "HOU"
        }
        
        return team_mapping.get(team_id, "FA")
    
    def _get_season_projection(self, player: Dict[str, Any]) -> float:
        """Extract season projection from player data"""
        stats = player.get("stats", [])
        
        for stat in stats:
            if stat.get("seasonId") == 2024 and stat.get("statSourceId") == 1:
                return stat.get("appliedTotal", 0.0)
        
        return 0.0
