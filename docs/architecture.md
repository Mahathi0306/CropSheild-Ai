# Architecture Overview — CropShield AI

## 1. Purpose

CropShield AI is a **farmer-side crop insurance claim investigation system**. It enables farmers to register claims, upload insurance policies, rejection letters, and supporting documents, trigger an AI-assisted investigation grounded in policy text, review missing evidence and potential inconsistencies, and preview/download evidence-referenced grievance drafts. Reviewers monitor claims, review investigation outputs, record notes, and manage claim statuses.

---

## 2. System Architecture

The repository is structured as a three-module monorepo with strict separation of concerns:

```mermaid
flowchart LR
    U_F["Farmer Browser"] --> FE["Frontend\nReact + Vite + Tailwind\n:5173"]
    U_R["Reviewer Browser"] --> FE
    FE -->|"REST JSON + JWT\n/api/v1/*"| BE["Backend\nNode.js + Express\n:5000"]
    BE -->|"Mongoose / MongoDB Driver"| DB[("MongoDB\ncropshield_ai\n:27017")]
    BE -->|"File Read/Write"| FS["Local Upload Storage\nbackend/uploads/"]
    BE -->|"Internal HTTP + X-Internal-API-Key\n/ai/v1/*"| AI["AI Service\nPython + FastAPI\n:8000"]
    AI -->|"RAG Retrieval"| VS[("Policy Vector Store\nai-service/data/vectorstore/")]
    AI -->|"HTTPS API"| LLM["Configured LLM Provider API"]
```

### Key Architectural Boundaries

1. **Frontend never calls the AI Service or MongoDB directly.** All client requests go through the Backend REST API (`/api/v1`).
2. **AI Service never reads or writes MongoDB directly.** It is a stateless analysis service (aside from its own policy knowledge base index/vector store) that receives structured inputs and returns validated JSON outputs.
3. **Backend is the single system of record.** It enforces authentication (JWT), role-based access control (`farmer`, `reviewer`), file validation/storage, MongoDB persistence, timeline logging, AI orchestration, and grievance report export.
4. **LLM API keys stay strictly in `ai-service/.env`.** Never expose LLM credentials to `frontend/` or `backend/`.

---

## 3. Core End-to-End Flow

```mermaid
sequenceDiagram
    participant F as Farmer (Frontend)
    participant B as Backend (Express)
    participant D as MongoDB
    participant A as AI Service (FastAPI)

    F->>B: POST /api/v1/claims (create draft)
    B->>D: Save claim + timeline event
    B-->>F: 201 Created (claim)

    F->>B: POST /api/v1/claims/:claimId/documents (multipart)
    B->>D: Validate, store file, save document metadata + timeline event
    B-->>F: 201 Created (uploaded documents)

    F->>B: POST /api/v1/claims/:claimId/investigations
    B->>D: Set claim status = under_investigation, add timeline event
    B->>A: POST /ai/v1/investigations/analyze (X-Internal-API-Key)
    Note over A: Extract text -> Retrieve policy clauses (RAG) -> Compare evidence -> Detect gaps & inconsistencies -> Validate JSON
    A-->>B: 200 OK (structured investigation JSON)
    B->>D: Persist investigation result, update claim status & timeline
    B-->>F: 200 OK (investigation result)

    F->>B: POST /api/v1/claims/:claimId/grievance
    B->>A: POST /ai/v1/grievances/generate
    A-->>B: 200 OK (evidence-referenced grievance draft)
    B->>D: Save grievance report + timeline event
    B-->>F: 201 Created (grievance report)
```

---

## 4. Internal Service Communication

- **Frontend ↔ Backend:** Public REST API over HTTP/HTTPS with `Authorization: Bearer <accessToken>` for protected routes. CORS restricted to `CORS_ORIGIN`.
- **Backend ↔ AI Service:** Internal REST API with `X-Internal-API-Key: <AI_SERVICE_API_KEY>`. When the AI service needs to download claim files referenced in `POST /ai/v1/investigations/analyze`, the Backend supplies a short-lived signed `fileUrl` (or internal download endpoint protected by the same API key) so the AI service does not depend on Backend disk paths.
- **Standalone / Mock Mode:**
  - Frontend supports `VITE_USE_MOCK_API=true` using fixture JSON matching [api-contract.md](api-contract.md).
  - Backend supports `USE_MOCK_AI=true` to return contract-compliant mock investigation/grievance payloads without calling FastAPI.
  - AI Service supports `AI_USE_MOCK=true` to return contract-compliant mock structured outputs without invoking an external LLM API.

---

## 5. Claim Lifecycle States

```mermaid
stateDiagram-v2
    [*] --> draft
    draft --> submitted : Farmer submits claim
    submitted --> under_investigation : Investigation triggered
    under_investigation --> missing_evidence : Required evidence missing
    under_investigation --> investigation_completed : All key checks completed
    missing_evidence --> under_investigation : New evidence uploaded & re-analyzed
    missing_evidence --> investigation_completed : Reviewer waives/accepts
    investigation_completed --> grievance_drafted : Grievance draft generated
    grievance_drafted --> under_review : Sent to reviewer queue
    under_review --> resolved : Review concluded
    under_review --> missing_evidence : Reviewer requests docs
    resolved --> closed : Case closed
    closed --> [*]
```

---

## 6. Document Storage & Upload Pipeline

- Supported formats: **PDF** (`application/pdf`), **JPEG** (`image/jpeg`), **PNG** (`image/png`).
- Default maximum size: **10 MB** per file (`MAX_FILE_SIZE_MB=10`).
- Stored filenames are generated server-side (e.g., UUID + safe extension) — never trust raw user filenames for filesystem paths.
- Original filenames and MIME types are retained only as metadata in MongoDB.
- Files in `backend/uploads/` and vector/data caches in `ai-service/data/` are excluded from Git via `.gitignore`.

---

## 7. Security & Configuration Principles

- Passwords hashed with `bcrypt` (or `argon2`) in Backend; never stored or returned in plaintext.
- JWT secret, MongoDB URI, `AI_SERVICE_API_KEY`, and `LLM_API_KEY` loaded exclusively from environment variables.
- Input validation performed at every boundary: Frontend form checks, Backend request validation middleware, AI Service Pydantic schema validation.
- Role-based access control enforced strictly on the Backend (`farmer` can only access their own claims; `reviewer` can access assigned/queue claims).
- AI outputs must be treated as **decision-support drafts** referencing actual uploaded evidence and policy citations—never guaranteed legal outcomes.

---

## 8. Implementation Status

| Component | Current Status |
| --- | --- |
| Monorepo structure & contracts | Ready |
| Frontend (`frontend/`) | Scaffolded placeholder only (business UI not implemented) |
| Backend (`backend/`) | Scaffolded `/api/v1/health` skeleton only (APIs/DB not implemented) |
| AI Service (`ai-service/`) | Scaffolded `/health` FastAPI skeleton only (OCR/RAG/LLM not implemented) |
