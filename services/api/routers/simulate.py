from fastapi import APIRouter
from ..schemas import SimulationConfig, DraftState
from ..core.repository import STORE
from ..core.simulator import simulate_mock_draft

router = APIRouter()

@router.post("/mock", response_model=DraftState)
def run_mock(config: SimulationConfig):
    players = STORE.list_players()
    return simulate_mock_draft(players, config)

