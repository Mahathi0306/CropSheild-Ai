# Setup Instructions — CropShield AI

This guide explains how to set up and run each module **independently** during development and **together** during integration.

---

## 1. Prerequisites

| Tool | Recommended Version | Needed For |
| --- | --- | --- |
| Git | 2.40+ | All modules |
| Node.js & npm | Node 20+ (LTS) / npm 10+ | `frontend/`, `backend/` |
| Python | 3.11+ | `ai-service/` |
| MongoDB | 7.0+ (local or Atlas URI) | `backend/` |

Check installed versions:

```bash
git --version
node --version
npm --version
python --version
```

> On Linux/macOS, you may need `python3` instead of `python`.

---

## 2. Environment Files (Required Before Running)

Never commit `.env` files. Create local `.env` files by copying each module's `.env.example`:

- `frontend/.env.example` → `frontend/.env`
- `backend/.env.example` → `backend/.env`
- `ai-service/.env.example` → `ai-service/.env`

The root [.env.example](../.env.example) is a reference summary only.

---

## 3. Running Module 1: Frontend (`frontend/`)

**Branch:** `feature/frontend`  
**Default URL:** `http://localhost:5173`

```bash
cd frontend
cp .env.example .env       # PowerShell: Copy-Item .env.example .env
npm install
npm run dev
```

- Set `VITE_USE_MOCK_API=true` in `frontend/.env` to develop against mock data matching [api-contract.md](api-contract.md) without running Backend.
- Set `VITE_USE_MOCK_API=false` and `VITE_API_BASE_URL=http://localhost:5000/api/v1` when integrating with Backend.

---

## 4. Running Module 2: Backend (`backend/`)

**Branch:** `feature/backend`  
**Default URL:** `http://localhost:5000`

```bash
cd backend
cp .env.example .env       # PowerShell: Copy-Item .env.example .env
npm install
npm run dev
```

Verify health endpoint:
- Open or request `http://localhost:5000/api/v1/health`

Notes:
- Keep `USE_MOCK_AI=true` while developing Backend without running FastAPI.
- Make sure MongoDB is running (or supply a MongoDB Atlas URI in `MONGODB_URI`) once database integration is implemented.
- Never commit `backend/uploads/*`.

---

## 5. Running Module 3: AI Service (`ai-service/`)

**Branch:** `feature/ai-engine`  
**Default URL:** `http://localhost:8000`  
**Interactive Docs (Swagger):** `http://localhost:8000/docs`

### Windows (PowerShell)

```powershell
cd ai-service
Copy-Item .env.example .env
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Linux / macOS

```bash
cd ai-service
cp .env.example .env
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Verify health endpoint:
- Open or request `http://localhost:8000/health`

Notes:
- Keep `AI_USE_MOCK=true` until an `LLM_API_KEY` and pipeline implementations are ready.
- Never commit `.venv/`, `ai-service/.env`, or files under `ai-service/data/raw/`, `data/processed/`, or `data/vectorstore/`.

---

## 6. Full Integration Checklist (All Three Modules Running)

When integrating on `develop`:

1. Start **MongoDB** (local service or Atlas).
2. Set matching `AI_SERVICE_API_KEY` in `backend/.env` and `ai-service/.env`.
3. Set `CORS_ORIGIN=http://localhost:5173` in `backend/.env`.
4. Set `AI_SERVICE_URL=http://localhost:8000` and `USE_MOCK_AI=false` in `backend/.env`.
5. Set `LLM_API_KEY`, `LLM_MODEL`, `EMBEDDING_MODEL`, and `AI_USE_MOCK=false` in `ai-service/.env` (once AI pipelines are implemented).
6. Set `VITE_API_BASE_URL=http://localhost:5000/api/v1` and `VITE_USE_MOCK_API=false` in `frontend/.env`.
7. Start all three services in separate terminals and verify:
   - `http://localhost:5000/api/v1/health` returns `status: "ok"`
   - `http://localhost:8000/health` returns `status: "ok"`
   - `http://localhost:5173` loads cleanly

---

## 7. Common Troubleshooting

| Issue | Resolution |
| --- | --- |
| Port already in use (`5173`, `5000`, `8000`) | Stop the conflicting process or update the port in the module's `.env` and matching service URLs. |
| CORS error in browser | Ensure `CORS_ORIGIN` in `backend/.env` matches the exact Frontend origin (`http://localhost:5173`). |
| `401 UNAUTHORIZED` between Backend and AI Service | Confirm `AI_SERVICE_API_KEY` matches identically in `backend/.env` and `ai-service/.env`. |
| Python virtual env activation blocked on Windows PowerShell | Run `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser` once, or run `.venv\Scripts\uvicorn app.main:app --reload --port 8000` directly. |
