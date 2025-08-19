import json
import csv
from io import StringIO
from pathlib import Path
from typing import Dict, List, Optional
from ..schemas import Player, LeagueSettings, DraftState

DATA_DIR = Path("data")
SAMPLE_PLAYERS_PATH = DATA_DIR / "sample_players.json"
PLAYERS_IMPORT_PATH = DATA_DIR / "players_import.json"
LEAGUES_PATH = DATA_DIR / "leagues.json"
DRAFT_BOARDS_DIR = DATA_DIR / "draft_boards"

class InMemoryStore:
    def __init__(self):
        self._ensure_dirs()
        self.leagues: Dict[str, LeagueSettings] = {}
        self.players: Dict[str, Player] = {}
        self._load_players()
        self._load_leagues()

    def _ensure_dirs(self):
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        DRAFT_BOARDS_DIR.mkdir(parents=True, exist_ok=True)

    def _load_players(self):
        # Prefer imported players if present
        if PLAYERS_IMPORT_PATH.exists():
            data = json.loads(PLAYERS_IMPORT_PATH.read_text())
        elif SAMPLE_PLAYERS_PATH.exists():
            data = json.loads(SAMPLE_PLAYERS_PATH.read_text())
        else:
            data = []
        for p in data:
            try:
                self.players[p["id"]] = Player(**p)
            except Exception:
                continue

    def _load_leagues(self):
        if LEAGUES_PATH.exists():
            try:
                raw = json.loads(LEAGUES_PATH.read_text())
                for lg in raw.values():
                    league = LeagueSettings(**lg)
                    self.leagues[league.league_id] = league
            except Exception:
                pass

    # League operations
    def upsert_league(self, league: LeagueSettings):
        self.leagues[league.league_id] = league
        self._persist_leagues()
        return league

    def get_league(self, league_id: str) -> Optional[LeagueSettings]:
        return self.leagues.get(league_id)

    def _persist_leagues(self):
        payload = {lid: l.model_dump() for lid, l in self.leagues.items()}
        LEAGUES_PATH.write_text(json.dumps(payload, indent=2))

    # Player operations
    def list_players(self) -> List[Player]:
        return list(self.players.values())

    def import_players_csv(self, csv_bytes: bytes) -> int:
        text = csv_bytes.decode("utf-8", errors="ignore")
        reader = csv.DictReader(StringIO(text))
        count = 0
        new_players: Dict[str, Player] = {}
        for row in reader:
            # Normalize keys
            def g(*keys, default=None):
                for k in keys:
                    if k in row and row[k]:
                        return row[k]
                return default
            pid = g("id", "player_id", "pid", default=None)
            name = g("name", "player", "player_name")
            pos = (g("position", "pos") or "").upper()
            team = g("team", "tm", default="FA")
            bye = g("bye_week", "bye", "byeweek")
            adp = g("adp", "avg_draft_pos")
            proj = g("projection", "proj", "points")
            if not name or not pos:
                continue
            if not pid:
                pid = f"{name}_{team}_{pos}".replace(" ", "_")
            try:
                bye_i = int(bye) if bye not in (None, "") else None
            except Exception:
                bye_i = None
            try:
                adp_f = float(adp) if adp not in (None, "") else None
            except Exception:
                adp_f = None
            try:
                proj_f = float(proj) if proj not in (None, "") else None
            except Exception:
                proj_f = None
            try:
                p = Player(id=str(pid), name=name, team=team, position=pos, bye_week=bye_i, adp=adp_f, projection=proj_f)
                new_players[p.id] = p
                count += 1
            except Exception:
                continue
        if count > 0:
            self.players = new_players
            PLAYERS_IMPORT_PATH.write_text(json.dumps([p.model_dump() for p in self.players.values()], indent=2))
        return count

    # Draft boards persistence
    def save_draft_board(self, league_id: str, state: DraftState):
        path = DRAFT_BOARDS_DIR / f"{league_id}.json"
        path.write_text(json.dumps(state.model_dump(), indent=2))

    def load_draft_board(self, league_id: str) -> Optional[DraftState]:
        path = DRAFT_BOARDS_DIR / f"{league_id}.json"
        if path.exists():
            try:
                raw = json.loads(path.read_text())
                return DraftState(**raw)
            except Exception:
                return None
        return None

STORE = InMemoryStore()
