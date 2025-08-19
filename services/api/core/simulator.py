from typing import List, Dict, Optional
import random
from ..schemas import Player, SimulationConfig, DraftPick, DraftState
from .rankings import merge_rankings

# Simple mock-draft simulator with optional opponent tendencies
# tendencies: list of per-team position priority lists, e.g., [["RB","WR","QB"...], ...]

def simulate_mock_draft(players: List[Player], config: SimulationConfig, tendencies: Optional[List[List[str]]] = None) -> DraftState:
    rng = random.Random(config.seed)
    rankings = merge_rankings([p for p in players if (p.projection or 0) > 0])
    available = {p.id: p for p in rankings}

    state = DraftState(league_id="SIM", teams=config.teams, rounds=config.rounds, picks=[])
    roster_need = [{pos: config.roster.get(pos, 0) for pos in config.roster} for _ in range(config.teams)]

    overall = 1
    for rnd in range(config.rounds):
        order = list(range(config.teams)) if rnd % 2 == 0 else list(range(config.teams))[::-1]
        for team_idx in order:
            choice = None
            # Apply tendencies if provided
            if tendencies and team_idx < len(tendencies):
                prefs = tendencies[team_idx]
                for pref_pos in prefs:
                    for p in rankings:
                        if p.id in available and p.position == pref_pos:
                            need = roster_need[team_idx].get(p.position, 0)
                            if need > 0:
                                choice = p
                                break
                    if choice:
                        break
            # Fallback to need-based best available
            if not choice:
                for p in rankings:
                    if p.id not in available:
                        continue
                    need = roster_need[team_idx].get(p.position, 0)
                    if need > 0:
                        choice = p
                        break
            # Fallback to global best
            if not choice:
                for p in rankings:
                    if p.id in available:
                        choice = p
                        break
            if not choice:
                break
            available.pop(choice.id)
            if roster_need[team_idx].get(choice.position, 0) > 0:
                roster_need[team_idx][choice.position] -= 1
            state.picks.append(DraftPick(overall=overall, team_index=team_idx, player_id=choice.id))
            overall += 1
    return state
