from typing import Dict, List
from ..schemas import Player, Position, Tier

# Basic tiering: break by gaps in projection percentiles per position

def build_tiers(players: List[Player], gaps: Dict[Position, float] | None = None) -> List[Tier]:
    gaps = gaps or {"QB":0.15, "RB":0.12, "WR":0.12, "TE":0.15, "K":0.2, "DST":0.2}
    tiers: List[Tier] = []
    for pos in ["QB","RB","WR","TE","K","DST"]:
        pool = [p for p in players if p.position == pos and p.projection is not None]
        pool.sort(key=lambda p: p.projection or 0, reverse=True)
        if not pool:
            continue
        tier_idx = 1
        anchor = pool[0].projection or 0
        cur: List[str] = []
        for p in pool:
            proj = p.projection or 0
            if anchor == 0:
                cur.append(p.id)
                continue
            drop = (anchor - proj) / anchor
            if drop > gaps[pos] and cur:
                tiers.append(Tier(position=pos, tier=tier_idx, player_ids=cur))
                tier_idx += 1
                cur = [p.id]
                anchor = proj
            else:
                cur.append(p.id)
        if cur:
            tiers.append(Tier(position=pos, tier=tier_idx, player_ids=cur))
    return tiers

