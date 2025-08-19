from fastapi import APIRouter, UploadFile, File
from typing import Dict, List
from ..core.repository import STORE
from ..schemas import Player
from ..core.rankings import merge_rankings
import csv
from io import StringIO

router = APIRouter()

# In-memory weights for MVP; could be per-league or persisted similarly
WEIGHTS: Dict[str, float] = {"projection": 0.7, "adp": 0.3}

@router.get("/weights")
def get_weights():
    return WEIGHTS

@router.post("/weights")
def set_weights(payload: Dict[str, float]):
    global WEIGHTS
    WEIGHTS = payload
    return WEIGHTS

@router.get("/merged", response_model=List[Player])
def get_merged():
    return merge_rankings(STORE.list_players(), WEIGHTS)

@router.post("/import_csv")
def import_rankings(file: UploadFile = File(...)):
    # Reuse players CSV import, but allow a second file for ADP-only or source-only
    content = file.file.read()
    count = STORE.import_players_csv(content)
    return {"imported": count}

