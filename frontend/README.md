# Frontend Module — CropShield AI

- **Branch:** `feature/frontend`
- **Stack:** React + Vite + Tailwind CSS
- **Default URL:** `http://localhost:5173`
- **Status:** Scaffolded placeholder only (features not yet implemented)

---

## Assigned Responsibilities

- Login and registration
- Farmer dashboard
- Claim creation
- Document uploads (`.pdf`, `.jpg`, `.jpeg`, `.png`, max `10 MB`)
- Claim status tracking
- Evidence timeline
- AI investigation results view
- Missing evidence checklist
- Grievance report preview and download trigger
- Reviewer dashboard

> Full API contract: [../docs/api-contract.md](../docs/api-contract.md)  
> Full module scope: [../docs/module-responsibilities.md](../docs/module-responsibilities.md)

---

## Folder Structure

```text
frontend/
├── public/
├── src/
│   ├── assets/             # Images, icons, static media
│   ├── components/         # Reusable UI components (common, layout, claims)
│   ├── context/            # Auth / app state context
│   ├── hooks/              # Custom React hooks
│   ├── mocks/              # Mock JSON fixtures matching docs/api-contract.md
│   ├── pages/              # Route views (auth, farmer, reviewer)
│   ├── services/           # Backend API client (axios/fetch wrappers)
│   ├── utils/              # Formatters, validators, constants
│   ├── App.jsx             # Root placeholder component
│   ├── index.css           # Tailwind CSS entry
│   └── main.jsx            # Vite React entry point
├── .env.example
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
└── README.md
```

---

## Setup & Run Locally

```bash
cd frontend
cp .env.example .env       # PowerShell: Copy-Item .env.example .env
npm install
npm run dev
```

Build check:
```bash
npm run build
```

---

## Independent Development (Mock Mode)

Set `VITE_USE_MOCK_API=true` in `frontend/.env` to build and test screens against JSON fixtures inside `src/mocks/` matching [../docs/api-contract.md](../docs/api-contract.md) before the Backend is ready.

When integrating with Backend, set:
- `VITE_USE_MOCK_API=false`
- `VITE_API_BASE_URL=http://localhost:5000/api/v1`

> **Security:** Never place secrets, JWT signing keys, MongoDB URIs, or LLM API keys in any `VITE_*` variable — they are exposed to the browser bundle.
