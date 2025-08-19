from fastapi import APIRouter, HTTPException
from typing import List, Set
from ..schemas import SuggestionRequest, VORPResult, DraftState
from ..core.repository import STORE
from ..core.vorp import compute_vorp

router = APIRouter()


def _apply_filters_and_weights(vorp: List[VORPResult], state: DraftState, roster_needs: dict[str, int]) -> List[VORPResult]:
    drafted: Set[str] = {p.player_id for p in state.picks}
    # Remove drafted
    filtered = [r for r in vorp if r.player_id not in drafted]
    # Simple roster-need and scarcity weighting
    # Need bonus: +10% per needed slot at that position (capped)
    # Scarcity: proportional to inverse of remaining players in top 50 at position
    from ..core.repository import STORE as _S
    players = {p.id: p for p in _S.list_players()}

    pos_counts = {pos: 0 for pos in roster_needs.keys()}
    for r in filtered[:50]:
        pos = players[r.player_id].position
        if pos in pos_counts:
            pos_counts[pos] += 1
    results: List[VORPResult] = []
    for r in filtered:
        p = players.get(r.player_id)
        if not p:
            continue
        val = r.value
        need = max(0, roster_needs.get(p.position, 0))
        need_multiplier = 1.0 + min(need * 0.1, 0.3)
        scarcity_pool = max(1, pos_counts.get(p.position, 1))
        scarcity_multiplier = 1.0 + min(0.2, 1.0 / scarcity_pool)
        results.append(VORPResult(player_id=r.player_id, value=val * need_multiplier * scarcity_multiplier))
    results.sort(key=lambda x: x.value, reverse=True)
    return results


@router.post("/suggest", response_model=List[VORPResult])
def suggest_picks(req: SuggestionRequest):
    league = STORE.get_league(req.league_id)
    if not league:
        raise HTTPException(status_code=404, detail="League not configured")
    players = STORE.list_players()
    drafted_ids = {p.player_id for p in req.draft_state.picks}
    vorp = compute_vorp(
        players,
        league.roster,
        req.draft_state.teams,
        exclude_ids=drafted_ids,
        scoring=league.scoring,
    )
    # Derive simple roster needs for the requesting team
    needs = {pos: max(0, slots) for pos, slots in league.roster.items()}
    for pick in req.draft_state.picks:
        if pick.team_index == req.team_index:
            pos = next((p.position for p in players if p.id == pick.player_id), None)
            if pos and pos in needs and needs[pos] > 0:
                needs[pos] -= 1
    out = _apply_filters_and_weights(vorp, req.draft_state, needs)
    return out[:10]

@router.post("/save_board")
def save_board(state: DraftState):
    STORE.save_draft_board(state.league_id, state)
    return {"saved": True}

@router.get("/board/{league_id}", response_model=DraftState | None)
def load_board(league_id: str):
    return STORE.load_draft_board(league_id)
