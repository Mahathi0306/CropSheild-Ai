# Module Responsibilities — CropShield AI

The project is split into **exactly three independent modules**. Each teammate owns one directory and works on one dedicated feature branch created from `develop`.

---

## Module 1: Frontend (`frontend/`)

- **Branch:** `feature/frontend`
- **Stack:** React + Vite + Tailwind CSS
- **Owns:**
  - Authentication pages (Login, Registration) and token/session state
  - Role-based routing (`farmer` vs `reviewer`)
  - Farmer dashboard (claim list, statuses, quick actions)
  - Claim creation and editing forms (client-side validation)
  - Document upload interface (`.pdf`, `.jpg`, `.jpeg`, `.png`, size & type checks)
  - Claim status tracking view
  - Evidence timeline view (chronological events)
  - AI investigation results view (summary, rejection analysis, policy comparisons, inconsistencies)
  - Missing evidence checklist (status display & linking uploaded documents)
  - Grievance report preview and download trigger (`pdf` / `txt` / `json`)
  - Reviewer dashboard (queue filters, counts, claim inspection, status updates, notes)
  - Reusable UI components and API service layer (`src/services/`)
  - Mock API adapter (`VITE_USE_MOCK_API=true`) matching [api-contract.md](api-contract.md)
- **Must NOT do:**
  - Connect directly to MongoDB or the AI Service
  - Store secrets or LLM API keys in `VITE_*` variables
  - Re-implement backend business rules (RBAC enforcement, file storage, PDF generation)
  - Edit files inside `backend/` or `ai-service/` without coordination

---

## Module 2: Backend (`backend/`)

- **Branch:** `feature/backend`
- **Stack:** Node.js + Express.js + MongoDB
- **Owns:**
  - Express REST API matching `/api/v1/*` in [api-contract.md](api-contract.md)
  - JWT authentication and password hashing (`bcrypt`)
  - Role-based access control (`farmer`, `reviewer`) and claim ownership guards
  - User and claim lifecycle management (status transition checks)
  - MongoDB connection, Mongoose schemas, indexes, and seed scripts (see [database-schema.md](database-schema.md))
  - Document upload validation, safe filename generation, local storage management (`uploads/`), and download streaming
  - Evidence timeline event logging (append-only)
  - Reviewer notes and dashboard aggregation endpoints
  - HTTP integration client for calling the AI Service (`X-Internal-API-Key`, timeouts, error mapping)
  - Persisting AI investigation outputs and grievance drafts in MongoDB
  - Grievance report export/download (`pdf`, `txt`, `json`)
  - Mock AI adapter (`USE_MOCK_AI=true`) returning contract-compliant fixtures
- **Must NOT do:**
  - Implement OCR, embeddings, RAG chunking, LLM prompting, or policy extraction logic
  - Store LLM API keys
  - Build React UI components
  - Edit files inside `frontend/` or `ai-service/` without coordination

---

## Module 3: AI / GenAI (`ai-service/`)

- **Branch:** `feature/ai-engine`
- **Stack:** Python + FastAPI + LLM API + RAG + Document Intelligence
- **Owns:**
  - FastAPI internal endpoints matching `/ai/v1/*` in [api-contract.md](api-contract.md)
  - Internal API key authentication middleware (`X-Internal-API-Key`)
  - Insurance policy document text extraction and clause structuring
  - Rejection letter analysis and key field extraction
  - Supporting claim document processing (PDF / image OCR)
  - Policy knowledge base ingestion, chunking, embeddings, and vector store management (`data/vectorstore/`)
  - RAG-based policy clause retrieval
  - Evidence vs. policy requirement comparison
  - Missing evidence identification with policy clause citations
  - Potential inconsistency detection with document excerpts/references
  - Evidence-referenced structured investigation report generation
  - Grievance draft generation referencing actual claim evidence and policy clauses
  - Strict Pydantic input/output validation matching [api-contract.md](api-contract.md)
  - Mock mode (`AI_USE_MOCK=true`) returning contract-compliant outputs without LLM calls
- **Must NOT do:**
  - Connect directly to MongoDB
  - Handle farmer/reviewer JWT auth or user management
  - Serve frontend UI assets
  - Claim accuracy or completion of any AI pipeline before testing against real sample documents
  - Edit files inside `frontend/` or `backend/` without coordination

---

## Shared Changes Protocol

Files outside module directories — `docs/`, root `README.md`, root `.gitignore`, root `.env.example`, and `.github/` — are owned by the **repository owner**. If a teammate needs a contract change (new endpoint, changed field, new env var):
1. Propose the change to the repository owner first.
2. Update [api-contract.md](api-contract.md) and/or [database-schema.md](database-schema.md).
3. Notify the other two teammates so all three branches stay aligned.
