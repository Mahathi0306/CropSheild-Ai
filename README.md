# CropShield AI

**Farmer-side Crop Insurance Claim Investigation System**

CropShield AI helps farmers understand crop insurance claim rejections, compare submitted evidence against policy requirements, identify missing evidence or potential inconsistencies, and generate evidence-referenced grievance drafts. Reviewers can inspect structured investigation reports and manage claim review workflows.

> **Project Status:** Repository setup, architecture, folder structure, and integration contracts are prepared. Application features and AI pipelines are **not yet implemented** and are scaffolded for independent parallel development.

---

## Repository Structure

```text
CropShield-AI/
├── frontend/                  # Module 1: React + Vite + Tailwind CSS (branch: feature/frontend)
├── backend/                   # Module 2: Node.js + Express + MongoDB (branch: feature/backend)
├── ai-service/                # Module 3: Python + FastAPI + GenAI/RAG (branch: feature/ai-engine)
├── docs/                      # Shared architecture, contracts, schema, and workflow docs
│   ├── architecture.md
│   ├── api-contract.md
│   ├── database-schema.md
│   ├── module-responsibilities.md
│   ├── git-workflow.md
│   └── setup-instructions.md
├── .github/
│   └── PULL_REQUEST_TEMPLATE.md
├── .env.example               # Overview of environment variables across all modules
├── .gitignore
└── README.md
```

---

## Technology Stack

| Layer | Technology | Default Local Port |
| --- | --- | --- |
| Frontend | React + Vite + Tailwind CSS | `http://localhost:5173` |
| Backend | Node.js + Express.js | `http://localhost:5000` |
| Database | MongoDB | `mongodb://localhost:27017/cropshield_ai` |
| AI Service | Python + FastAPI (LLM API + RAG + Document Intelligence) | `http://localhost:8000` |

---

## Modules & Branch Ownership

| Module | Directory | Branch | Primary Owner Scope |
| --- | --- | --- | --- |
| Frontend | `frontend/` | `feature/frontend` | UI, auth flows, dashboards, uploads, timelines, AI result views, grievance preview/download |
| Backend | `backend/` | `feature/backend` | REST APIs, JWT auth, RBAC, MongoDB, file storage, AI orchestration, persistence, grievance export |
| AI / GenAI | `ai-service/` | `feature/ai-engine` | Document extraction, policy KB, RAG retrieval, evidence comparison, inconsistency checks, grievance drafting |

Branch hierarchy:
- `main` — stable production-ready code (owner-managed, PR only)
- `develop` — integration branch (owner-managed, PR only)
- `feature/frontend` — branched from `develop`
- `feature/backend` — branched from `develop`
- `feature/ai-engine` — branched from `develop`

---

## Documentation (Read Before Coding)

Start with these shared documents so all three modules integrate cleanly:

1. [Architecture Overview](docs/architecture.md)
2. [API Contract](docs/api-contract.md)
3. [Database Schema](docs/database-schema.md)
4. [Module Responsibilities](docs/module-responsibilities.md)
5. [Git Workflow](docs/git-workflow.md)
6. [Setup Instructions](docs/setup-instructions.md)

---

## Quick Start (Independent Development)

Each module has its own `.env.example` and `README.md`. Never commit real `.env` files or API keys.

1. **Frontend:** See [frontend/README.md](frontend/README.md)
2. **Backend:** See [backend/README.md](backend/README.md)
3. **AI Service:** See [ai-service/README.md](ai-service/README.md)

Full step-by-step setup (including prerequisites and MongoDB setup) is in [docs/setup-instructions.md](docs/setup-instructions.md).

---

## Development Principles

- Follow [docs/api-contract.md](docs/api-contract.md) as the single source of truth for request/response shapes.
- Keep module responsibilities separate (only Backend writes to MongoDB; only AI Service runs LLM/RAG/extraction).
- Use mock responses behind environment flags (`VITE_USE_MOCK_API`, `USE_MOCK_AI`, `AI_USE_MOCK`) for independent testing before integration.
- Never hardcode API keys, database URIs, JWT secrets, or passwords.
- Do not claim any AI capability works until it has been implemented and tested against sample documents.
