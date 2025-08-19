from typing import Dict, List, Optional, Set
from ..schemas import Player, Position, VORPResult, ScoringType

# Simple VORP: value = projection - replacement_level at position
# Replacement level approximated by the Nth best remaining player at the position

_POS_ORDER = ["QB", "RB", "WR", "TE", "K", "DST"]


def _scoring_multiplier(pos: str, scoring: Optional[ScoringType]) -> float:
    if scoring is None:
        return 1.0
    # Heuristic multipliers when only total projection is known
    if scoring == "ppr":
        return {"QB": 1.0, "RB": 1.08, "WR": 1.10, "TE": 1.08, "K": 1.0, "DST": 1.0}.get(pos, 1.0)
    if scoring == "half_ppr":
        return {"QB": 1.0, "RB": 1.04, "WR": 1.05, "TE": 1.04, "K": 1.0, "DST": 1.0}.get(pos, 1.0)
    return 1.0


def compute_replacement_levels(
    players: List[Player],
    roster: Dict[Position, int],
    teams: int,
    exclude_ids: Optional[Set[str]] = None,
    scoring: Optional[ScoringType] = None,
) -> Dict[Position, float]:
    exclude_ids = exclude_ids or set()
    replacement: Dict[Position, float] = {}
    for pos, slots in roster.items():
        count = max(1, slots * teams)
        pool = [
            p for p in players
            if p.position == pos and p.projection is not None and p.id not in exclude_ids
        ]
        pool.sort(key=lambda p: (p.projection or 0) * _scoring_multiplier(pos, scoring), reverse=True)
        idx = min(len(pool) - 1, count - 1) if pool else -1
        replacement[pos] = (pool[idx].projection * _scoring_multiplier(pos, scoring)) if idx >= 0 else 0.0
    return replacement


def compute_vorp(
    players: List[Player],
    roster: Dict[Position, int],
    teams: int,
    exclude_ids: Optional[Set[str]] = None,
    scoring: Optional[ScoringType] = None,
) -> List[VORPResult]:
    repl = compute_replacement_levels(players, roster, teams, exclude_ids=exclude_ids, scoring=scoring)
    results: List[VORPResult] = []
    for p in players:
        if p.id in (exclude_ids or set()):
            continue
        base = (p.projection or 0.0) * _scoring_multiplier(p.position, scoring)
        rep = repl.get(p.position, 0.0)
        results.append(VORPResult(player_id=p.id, value=base - rep))
    results.sort(key=lambda r: r.value, reverse=True)
    return results

