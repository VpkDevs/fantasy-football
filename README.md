## Fantasy Football App (Scaffold)

This repository contains a backend scaffold and core domain logic to support the fantasy football features you described. It focuses on API contracts and algorithms (VORP, tiers, draft suggestions, simulator) so we can iterate quickly and add a frontend and real data sources next.

### What’s included
- Python FastAPI backend with modular routers
- Core algorithms (first-pass heuristics and stubs)
- In-memory league configuration store
- Sample player dataset for local development
- Clear extension points for AI models, data feeds, and real-time updates

### Structure
- services/api/main.py — FastAPI app entrypoint (uvicorn target)
- services/api/schemas.py — Pydantic models
- services/api/routers/ — REST endpoints (league, players, draft, simulate)
- services/api/core/ — Domain logic (vorp, tiers, simulator, rankings, repository)
- data/sample_players.json — Small mock player pool

### Local run (proposal)
We haven’t installed dependencies on your machine yet. If you approve, we’ll use a package manager to install and run:

1) Create a venv (optional)
   - Windows PowerShell:
     python -m venv .venv
     .venv\\Scripts\\Activate.ps1

2) Install deps (requires your approval)
   pip install fastapi uvicorn pydantic[dotenv]

3) Run server
   uvicorn services.api.main:app --reload

4) Try endpoints
   - http://127.0.0.1:8000/health
   - http://127.0.0.1:8000/docs

### Next steps (recommendations)
- Confirm tech preferences (frontend: React/Next.js vs. mobile; DB: Postgres)
- Wire real data providers (e.g., Sleeper/ESPN/Yahoo APIs, injury/news feeds)
- Add persistence (Postgres + SQLModel/SQLAlchemy)
- Add background workers for projections/injuries (Celery/RQ + Redis)
- Add WebSocket updates for live draft and game events
- Implement AI layers (Draft Assistant, summaries, comparables) using your LLM/ML stack
- Build frontend (drag-and-drop rankings, dashboards, notifications)

### Notes
- The current implementation is safe and uses mock data; no external calls.
- Data schemas and endpoints are intended to be stable so a frontend can be built in parallel.
- We’ll expand unit/integration tests as we lock down behavior.


## Setup

    pip install -r requirements.txt
    python -m pytest -q tests

## License

MIT, see LICENSE.
