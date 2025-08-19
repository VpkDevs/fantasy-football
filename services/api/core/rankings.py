from typing import List, Dict
from ..schemas import Player

# Placeholder for source rankings merge; uses weighted projection and ADP as heuristic

def merge_rankings(players: List[Player], weights: Dict[str, float] | None = None) -> List[Player]:
    weights = weights or {"projection": 0.7, "adp": 0.3}
    def score(p: Player) -> float:
        proj = p.projection or 0
        adp = p.adp or 200.0
        adp_component = max(0.0, (250.0 - adp) / 250.0)  # higher is better
        return weights["projection"] * proj + weights["adp"] * adp_component
    return sorted(players, key=score, reverse=True)

