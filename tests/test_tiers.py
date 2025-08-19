from services.api.core.tiers import build_tiers
from services.api.core.repository import STORE


def test_build_tiers_positions_present():
    players = STORE.list_players()
    tiers = build_tiers(players)
    # Ensure tiers are grouped and non-empty for positions with projections
    assert isinstance(tiers, list)
    for t in tiers:
        assert len(t.player_ids) > 0

