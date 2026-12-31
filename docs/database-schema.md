# Database Schema — CropShield AI (MongoDB)

**Database Name:** `cropshield_ai`  
**Owner:** Backend module (`backend/`) — the AI service and Frontend must **never** connect directly to MongoDB.

All collections use automatic timestamps (`createdAt`, `updatedAt`) where noted, and store references as `ObjectId`. JSON API responses serialize `_id` to `id` (string).

---

## 1. Entity Relationship Overview

```mermaid
erDiagram
    USERS ||--o{ CLAIMS : "owns (farmerId)"
    USERS ||--o{ CLAIMS : "reviews (assignedReviewerId)"
    CLAIMS ||--o{ DOCUMENTS : "has"
    CLAIMS ||--o{ TIMELINE_EVENTS : "records"
    CLAIMS ||--o{ INVESTIGATIONS : "analyzed by"
    CLAIMS ||--o{ GRIEVANCE_REPORTS : "generates"
    CLAIMS ||--o{ REVIEWER_NOTES : "annotated by"
    INVESTIGATIONS ||--o{ GRIEVANCE_REPORTS : "basis for"
```

---

## 2. Collections

### 2.1 `users`

Stores Farmer and Reviewer accounts.

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `_id` | `ObjectId` | Yes | Primary key |
| `fullName` | `String` | Yes | Trimmed full name |
| `email` | `String` | Yes | Lowercase, unique index |
| `passwordHash` | `String` | Yes | `bcrypt` hash (never returned in API responses) |
| `phone` | `String` | No | Contact number |
| `role` | `String` | Yes | Enum: `"farmer"`, `"reviewer"` (default `"farmer"`) |
| `location.state` | `String` | No | State name |
| `location.district` | `String` | No | District name |
| `location.village` | `String` | No | Village/town name |
| `isActive` | `Boolean` | Yes | Default `true` |
| `createdAt` | `Date` | Yes | Auto |
| `updatedAt` | `Date` | Yes | Auto |

**Indexes:** `{ email: 1 }` (unique), `{ role: 1 }`

---

### 2.2 `claims`

Core crop insurance claim record.

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `_id` | `ObjectId` | Yes | Primary key |
| `claimReference` | `String` | Yes | Human-readable unique ID, e.g. `CS-2026-000101` |
| `farmerId` | `ObjectId` | Yes | Ref → `users._id` |
| `assignedReviewerId` | `ObjectId \| null` | No | Ref → `users._id` |
| `status` | `String` | Yes | Enum matching [api-contract.md](api-contract.md) |
| `policyNumber` | `String` | Yes | Policy identifier |
| `insurerName` | `String` | Yes | Insurance company name |
| `season` | `String` | Yes | e.g., `"Kharif 2026"` |
| `cropType` | `String` | Yes | e.g., `"Soybean"` |
| `landAreaAcres` | `Number` | Yes | Positive number |
| `lossDate` | `Date` | Yes | Date crop loss occurred |
| `lossCause` | `String` | Yes | Reported cause of loss |
| `claimedAmount` | `Number` | No | Non-negative amount |
| `rejectionReasonStated` | `String` | No | Reason stated in rejection letter |
| `description` | `String` | No | Farmer's summary |
| `location` | `Object` | No | `{ state, district, village, surveyNumber }` |
| `latestInvestigationId` | `ObjectId \| null` | No | Ref → `investigations._id` |
| `latestGrievanceId` | `ObjectId \| null` | No | Ref → `grievanceReports._id` |
| `submittedAt` | `Date \| null` | No | Set when status moves to `submitted` |
| `createdAt` | `Date` | Yes | Auto |
| `updatedAt` | `Date` | Yes | Auto |

**Indexes:**
- `{ claimReference: 1 }` (unique)
- `{ farmerId: 1, updatedAt: -1 }`
- `{ assignedReviewerId: 1, status: 1 }`
- `{ status: 1, updatedAt: -1 }`
- `{ policyNumber: 1 }`

---

### 2.3 `documents`

Metadata for files uploaded by farmers (actual bytes live on storage, not inside MongoDB).

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `_id` | `ObjectId` | Yes | Primary key |
| `claimId` | `ObjectId` | Yes | Ref → `claims._id` |
| `uploadedBy` | `ObjectId` | Yes | Ref → `users._id` |
| `documentType` | `String` | Yes | Enum: `policy_document`, `rejection_letter`, `claim_application`, `land_record`, `crop_loss_photo`, `weather_report`, `inspection_report`, `bank_or_receipt`, `other` |
| `originalName` | `String` | Yes | Sanitized display name |
| `storedFileName` | `String` | Yes | Server-generated UUID filename |
| `storagePath` | `String` | Yes | Relative path inside `UPLOAD_DIR` (never exposed directly to Frontend) |
| `mimeType` | `String` | Yes | `application/pdf`, `image/jpeg`, `image/png` |
| `sizeBytes` | `Number` | Yes | File size in bytes |
| `description` | `String` | No | Optional uploader note |
| `isDeleted` | `Boolean` | Yes | Soft-delete flag (default `false`) |
| `createdAt` | `Date` | Yes | Upload timestamp |

**Indexes:** `{ claimId: 1, documentType: 1, isDeleted: 1 }`

---

### 2.4 `timelineEvents`

Append-only audit and evidence timeline for each claim.

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `_id` | `ObjectId` | Yes | Primary key |
| `claimId` | `ObjectId` | Yes | Ref → `claims._id` |
| `eventType` | `String` | Yes | Enum matching [api-contract.md](api-contract.md) |
| `title` | `String` | Yes | Short display heading |
| `description` | `String` | No | Human-readable detail |
| `actor.userId` | `ObjectId \| null` | No | `null` for system/AI events |
| `actor.role` | `String` | Yes | `"farmer"`, `"reviewer"`, or `"system"` |
| `actor.name` | `String` | Yes | Cached display name |
| `metadata` | `Object` | No | Extra structured references (e.g., `documentId`, `statusFrom`, `statusTo`) |
| `createdAt` | `Date` | Yes | Event timestamp |

**Indexes:** `{ claimId: 1, createdAt: 1 }`

---

### 2.5 `investigations`

Persisted outputs returned by `POST /ai/v1/investigations/analyze` (or mock responses).

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `_id` | `ObjectId` | Yes | Primary key |
| `claimId` | `ObjectId` | Yes | Ref → `claims._id` |
| `version` | `Number` | Yes | Incremented per re-analysis (`1`, `2`, ...) |
| `triggeredBy` | `ObjectId` | Yes | Ref → `users._id` |
| `summary` | `String` | Yes | Objective investigation summary |
| `rejectionAnalysis` | `Object` | Yes | `{ statedReasons[], clarityAssessment, notes }` |
| `policyComparisons` | `Array<Object>` | Yes | `{ requirement, policyClauseRef, policyExcerpt, evidenceStatus, supportingDocumentIds[], analysis }` |
| `missingEvidence` | `Array<Object>` | Yes | `{ itemId, documentType, title, reason, policyClauseRef, priority, status, linkedDocumentId }` |
| `inconsistencies` | `Array<Object>` | Yes | `{ inconsistencyId, severity, title, description, evidenceReferences[] }` |
| `recommendations` | `Array<String>` | Yes | Actionable next steps |
| `modelMetadata` | `Object` | Yes | `{ provider, model, promptVersion, ragTopK, isMock }` |
| `createdAt` | `Date` | Yes | Auto |

> `missingEvidence[].status` starts as `"pending"` when saved by the Backend and can transition to `"submitted"`, `"verified"`, or `"waived"`.

**Indexes:** `{ claimId: 1, version: -1 }`

---

### 2.6 `grievanceReports`

Persisted grievance drafts generated via `POST /ai/v1/grievances/generate`.

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `_id` | `ObjectId` | Yes | Primary key |
| `claimId` | `ObjectId` | Yes | Ref → `claims._id` |
| `investigationId` | `ObjectId` | Yes | Ref → `investigations._id` |
| `version` | `Number` | Yes | Incremented per regeneration |
| `generatedBy` | `ObjectId` | Yes | Ref → `users._id` |
| `tone` | `String` | Yes | e.g. `"formal"` |
| `subject` | `String` | Yes | Letter subject line |
| `recipient` | `String` | Yes | Target officer/insurer |
| `summary` | `String` | Yes | Short overview |
| `bodyMarkdown` | `String` | Yes | Full draft text in Markdown |
| `referencedEvidence` | `Array<Object>` | Yes | `{ documentId, fileName, excerpt }` |
| `policyCitations` | `Array<Object>` | Yes | `{ clauseId, policyName, excerpt }` |
| `modelMetadata` | `Object` | Yes | `{ provider, model, promptVersion, isMock }` |
| `createdAt` | `Date` | Yes | Auto |

**Indexes:** `{ claimId: 1, version: -1 }`

---

### 2.7 `reviewerNotes`

Notes added by reviewers on a claim.

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `_id` | `ObjectId` | Yes | Primary key |
| `claimId` | `ObjectId` | Yes | Ref → `claims._id` |
| `authorId` | `ObjectId` | Yes | Ref → `users._id` |
| `content` | `String` | Yes | Note body |
| `visibility` | `String` | Yes | `"internal"` or `"shared"` (default `"shared"`) |
| `createdAt` | `Date` | Yes | Auto |

**Indexes:** `{ claimId: 1, createdAt: -1 }`

---

## 3. AI Service Knowledge Base (Non-MongoDB)

The AI service maintains its own local policy knowledge base inside `ai-service/data/vectorstore/` (gitignored). Typical chunk metadata stored in the vector index:

```json
{
  "policyId": "pmfby-2026",
  "policyName": "PMFBY Operational Guidelines",
  "version": "2026",
  "clauseId": "Clause 4.2(b)",
  "sectionTitle": "Excess Rainfall Evidence",
  "page": 18,
  "sourceFile": "pmfby-guidelines.pdf"
}
```
