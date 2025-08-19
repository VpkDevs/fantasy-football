from fastapi.testclient import TestClient
from services.api.main import app

client = TestClient(app)


def test_suggest_filters_drafted_and_limits():
    # Configure league
    league = {
        "league_id": "lg1",
        "name": "Test",
        "scoring": "ppr",
        "roster": {"QB":1,"RB":2,"WR":2,"TE":1,"K":1,"DST":1},
        "bench_slots": 6,
    }
    client.post("/league/settings", json=league)
    # Initial suggest
    state = {"league_id":"lg1","teams":10,"rounds":15,"picks":[]}
    r = client.post("/draft/suggest", json={"league_id":"lg1","team_index":0,"draft_state":state})
    assert r.status_code == 200
    data = r.json()
    assert len(data) <= 10
    # Draft the top suggestion and ensure it disappears
    top = data[0]["player_id"]
    state["picks"].append({"overall":1,"team_index":0,"player_id":top})
    r2 = client.post("/draft/suggest", json={"league_id":"lg1","team_index":0,"draft_state":state})
    assert r2.status_code == 200
    data2 = r2.json()
    assert all(x["player_id"] != top for x in data2)

