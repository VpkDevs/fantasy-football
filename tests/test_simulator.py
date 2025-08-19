from services.api.core.simulator import simulate_mock_draft
from services.api.core.repository import STORE
from services.api.schemas import SimulationConfig


def test_simulate_mock_draft_rounds_teams():
    players = STORE.list_players()
    cfg = SimulationConfig(teams=6, rounds=3)
    state = simulate_mock_draft(players, cfg)
    # Limited by available players in sample data
    assert len(state.picks) == min(cfg.teams * cfg.rounds, len(players))
    # Snake order: first overall picks team 0
    assert state.picks[0].team_index == 0

