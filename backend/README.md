# Backend Module — CropShield AI

- **Branch:** `feature/backend`
- **Stack:** Node.js + Express.js + MongoDB
- **Default URL:** `http://localhost:5000` (API base: `/api/v1`)
- **Status:** Minimal health-check skeleton only (auth, MongoDB, uploads, and AI integration not yet implemented)

---

## Assigned Responsibilities

- REST APIs matching `/api/v1/*` in [../docs/api-contract.md](../docs/api-contract.md)
- JWT authentication and password hashing
- Role-based access control (`farmer`, `reviewer`)
- User and claim lifecycle management
- MongoDB integration (see [../docs/database-schema.md](../docs/database-schema.md))
- Document upload validation, local storage (`uploads/`), and download streaming
- Claim status tracking and append-only evidence timeline
- Internal HTTP communication with AI Service (`X-Internal-API-Key`)
- Saving investigation results and missing evidence checklist updates
- Grievance report persistence and download export (`pdf`, `txt`, `json`)

---

## Folder Structure

```text
backend/
├── src/
│   ├── config/             # Environment config & MongoDB connection setup
│   ├── controllers/        # Express request handlers
│   ├── middlewares/        # Auth (JWT), RBAC, validation, error handler, upload
│   ├── mocks/              # Mock AI responses matching docs/api-contract.md
│   ├── models/             # Mongoose schemas & indexes
│   ├── routes/             # Express routers mounted under /api/v1
│   ├── services/           # Business logic, storage, AI HTTP client, report export
│   ├── utils/              # Response helpers, logger, constants
│   ├── validators/         # Request payload schemas
│   └── server.js           # Minimal runnable Express entry point (/api/v1/health)
├── uploads/                # Local uploaded files (gitignored except .gitkeep)
├── .env.example
├── package.json
└── README.md
```

---

## Setup & Run Locally

```bash
cd backend
cp .env.example .env       # PowerShell: Copy-Item .env.example .env
npm install
npm run dev
```

Verify:
- `GET http://localhost:5000/api/v1/health`

---

## Planned Dependencies (Add When Implementing)

The starter `package.json` includes only `express`, `cors`, and `dotenv` so the health-check server runs immediately. Add packages as each feature is built:
- `mongoose` (MongoDB ODM)
- `bcryptjs`, `jsonwebtoken` (auth)
- `multer` (multipart file uploads)
- `zod` or `joi` (request validation)
- `helmet`, `morgan` (security headers & logging)
- PDF export library (e.g., `pdfkit`) for grievance downloads

---

## Independent Development (Mock Mode)

Set `USE_MOCK_AI=true` in `backend/.env` to return fixtures from `src/mocks/` instead of calling the FastAPI service.

When integrating with the AI Service:
- Set `USE_MOCK_AI=false`
- Set `AI_SERVICE_URL=http://localhost:8000`
- Ensure `AI_SERVICE_API_KEY` matches `ai-service/.env` identically
