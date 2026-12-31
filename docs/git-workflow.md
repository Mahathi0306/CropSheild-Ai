# Git Workflow — CropShield AI

The **repository owner** creates and manages all branches and approves every merge via GitHub Pull Requests.

---

## 1. Branch Strategy

Only these **five** branches should exist:

| Branch | Purpose | Who Pushes Directly |
| --- | --- | --- |
| `main` | Stable, production-ready releases | Nobody (PR from `develop` only) |
| `develop` | Integration branch for combining modules | Nobody (PR from feature branches only) |
| `feature/frontend` | Module 1 (`frontend/`) | Frontend teammate |
| `feature/backend` | Module 2 (`backend/`) | Backend teammate |
| `feature/ai-engine` | Module 3 (`ai-service/`) | AI / GenAI teammate |

**Rules:**
- Do **not** create extra feature branches unless the repository owner asks.
- Do **not** push directly to `main` or `develop`.
- Do **not** merge feature branches directly into `main`.
- All integration happens via **GitHub Pull Requests** into `develop`, reviewed and merged by the repository owner.

---

## 2. Owner Setup: Initialize Repo & Create Branches

Remote repository: `https://github.com/Mahathi0306/CropSheild-Ai.git`

Run these commands from inside the `CropShield-AI/` folder:

```bash
# 1. Initialize git repository on 'main' (if not already initialized)
git init -b main

# 2. Stage and create the initial commit (structure + docs + scaffolding)
git add .
git commit -m "chore: initial monorepo structure, docs, and module scaffolding"

# 3. Link remote GitHub repository (if not already linked) and push main
git remote add origin https://github.com/Mahathi0306/CropSheild-Ai.git
git push -u origin main

# 4. Create 'develop' from 'main' and push it
git checkout -b develop
git push -u origin develop

# 5. Create the three feature branches from 'develop' and push them
git checkout develop
git checkout -b feature/frontend
git push -u origin feature/frontend

git checkout develop
git checkout -b feature/backend
git push -u origin feature/backend

git checkout develop
git checkout -b feature/ai-engine
git push -u origin feature/ai-engine

# 6. Return to develop locally
git checkout develop
```

Verify branches on GitHub → you should see `main`, `develop`, `feature/frontend`, `feature/backend`, and `feature/ai-engine`.

---

## 3. Recommended GitHub Branch Protection (Owner)

In **GitHub → Settings → Branches → Add branch protection rule**:
- Add rule for `main`:
  - Require a pull request before merging
  - Block direct pushes and force pushes
- Add rule for `develop`:
  - Require a pull request before merging
  - Require 1 approval (repository owner) before merging
  - Block force pushes

---

## 4. Inviting Teammates (Owner)

1. Go to your repository on GitHub.
2. Open **Settings → Collaborators → Add people**.
3. Invite each teammate by GitHub username or email (they must accept the invitation).
4. Assign each teammate their module directory and branch:
   - Frontend teammate → `frontend/` on `feature/frontend`
   - Backend teammate → `backend/` on `feature/backend`
   - AI teammate → `ai-service/` on `feature/ai-engine`

---

## 5. Teammate Workflow (Push Only to Your Assigned Branch)

Example shown for the **Frontend** teammate (`feature/frontend`). Replace the branch name and folder for Backend (`feature/backend`, `backend/`) or AI (`feature/ai-engine`, `ai-service/`).

```bash
# 1. Clone the repository
git clone https://github.com/Mahathi0306/CropSheild-Ai.git
cd CropSheild-Ai

# 2. Fetch all branches and switch to your assigned branch
git fetch origin
git checkout -b feature/frontend origin/feature/frontend

# 3. Verify you are on the right branch
git branch --show-current
# Expected output: feature/frontend

# 4. Work ONLY inside your assigned folder (e.g. frontend/)
# 5. Stage, commit, and push your work
git status
git add frontend/
git commit -m "feat(frontend): add login and registration pages"
git push origin feature/frontend
```

### Pulling Updates From `develop`

When the repository owner merges shared updates or contracts into `develop`:

```bash
git fetch origin
git merge origin/develop
```

Resolve any conflicts within your branch and push back to your assigned feature branch.

---

## 6. Commit Message Convention

Use concise Conventional Commits scoped to your module:

- `feat(frontend): add claim creation form`
- `feat(backend): implement JWT login and register APIs`
- `feat(ai-engine): add PDF text extraction helper`
- `fix(backend): handle oversized upload error code`
- `docs: update grievance download query parameter`
- `chore(frontend): update .env.example with max file size`

---

## 7. Integration & Merging (Owner Only)

1. Teammate opens a **Pull Request** on GitHub:
   - **Base:** `develop`
   - **Compare:** `feature/frontend` (or `feature/backend` / `feature/ai-engine`)
2. Repository owner reviews the PR using [.github/PULL_REQUEST_TEMPLATE.md](../.github/PULL_REQUEST_TEMPLATE.md):
   - Only assigned module files touched (unless contract change agreed)
   - No `.env`, API keys, `node_modules/`, `venv/`, or uploaded files committed
   - API payloads match [api-contract.md](api-contract.md)
3. Owner merges approved PRs into `develop` (recommended order during first integration: `feature/backend` → `feature/ai-engine` → `feature/frontend`).
4. Test the full integrated system on `develop` with mock flags disabled (`VITE_USE_MOCK_API=false`, `USE_MOCK_AI=false`, `AI_USE_MOCK=false`).
5. Once stable, owner opens a PR from `develop` → `main` to publish a release.
