from services.api.core.vorp import compute_vorp, compute_replacement_levels
from services.api.core.repository import STORE


def test_compute_replacement_levels_basic():
    players = STORE.list_players()
    roster = {"QB": 1, "RB": 2, "WR": 2, "TE": 1, "K": 1, "DST": 1}
    repl = compute_replacement_levels(players, roster, teams=10)
    # Ensure all positions present
    for pos in roster:
        assert pos in repl
        assert isinstance(repl[pos], float)


def test_compute_vorp_sorted_desc():
    players = STORE.list_players()
    roster = {"QB": 1, "RB": 2, "WR": 2, "TE": 1, "K": 1, "DST": 1}
    vorp = compute_vorp(players, roster, teams=10)
    # Should be sorted descending by value
    vals = [v.value for v in vorp]
    assert vals == sorted(vals, reverse=True)

