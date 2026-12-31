# AI / GenAI Service — CropShield AI

- **Branch:** `feature/ai-engine`
- **Stack:** Python + FastAPI + LLM API + RAG + Document Intelligence
- **Default URL:** `http://localhost:8000` (API base: `/ai/v1`)
- **Interactive Docs:** `http://localhost:8000/docs`
- **Status:** Minimal FastAPI `/health` skeleton only — OCR, RAG, LLM extraction, investigation, and grievance generation are **not yet implemented**.

---

## Assigned Responsibilities

- Insurance policy document extraction
- Rejection letter analysis
- Claim document processing (PDF / image OCR)
- Policy knowledge base ingestion and indexing
- RAG-based policy clause retrieval
- Evidence and policy requirement comparison
- Missing evidence identification
- Potential inconsistency detection
- Evidence-referenced structured investigation reports
- Grievance draft generation
- Strict Pydantic input/output validation matching [../docs/api-contract.md](../docs/api-contract.md)

> **Important:** Do **not** connect directly to MongoDB. Backend calls this service via HTTP with `X-Internal-API-Key` and persists the returned JSON.

---

## Folder Structure

```text
ai-service/
├── app/
│   ├── api/                    # FastAPI routers for /ai/v1/* endpoints
│   ├── core/                   # Settings, auth middleware, logging
│   ├── document_processing/    # PDF parsing, OCR, rejection letter extraction
│   ├── mocks/                  # Contract-compliant mock JSON responses
│   ├── prompts/                # Versioned LLM prompt templates
│   ├── rag/                    # Chunking, embeddings, vector store, retriever
│   ├── schemas/                # Pydantic request/response schemas
│   ├── services/               # Investigation & grievance orchestration logic
│   ├── __init__.py
│   └── main.py                 # Minimal FastAPI entry point (/health)
├── data/
│   ├── raw/                    # Local sample documents (gitignored)
│   ├── processed/              # Extracted intermediate outputs (gitignored)
│   └── vectorstore/            # Local vector DB index (gitignored)
├── tests/                      # Unit & contract validation tests
├── .env.example
├── requirements.txt
└── README.md
```

---

## Setup & Run Locally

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

Verify:
- `GET http://localhost:8000/health`

---

## Independent Development (Mock Mode)

Keep `AI_USE_MOCK=true` in `ai-service/.env` to develop and validate FastAPI routes and Pydantic schemas without requiring an external LLM API key.

Planned dependencies (add to `requirements.txt` as features are implemented):
- PDF/OCR libraries (e.g., `pypdf`, `pymupdf`, `pytesseract`)
- Vector store / RAG tooling (e.g., `chromadb` or `faiss-cpu`)
- LLM provider SDK matching `LLM_PROVIDER`
- Testing (`pytest`, `httpx`)
