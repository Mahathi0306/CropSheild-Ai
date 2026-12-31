# API Contract — CropShield AI

This document is the **single source of truth** for communication between:
1. **Frontend → Backend** (`/api/v1/*`)
2. **Backend → AI Service** (`/ai/v1/*`)

> Any change to an endpoint path, request field, response field, enum value, or error format must be updated here and communicated to all teammates before merging into `develop`.

---

## 1. Global Conventions

| Convention | Value |
| --- | --- |
| Frontend Base URL (local) | `http://localhost:5173` |
| Backend Base URL (local) | `http://localhost:5000/api/v1` |
| AI Service Base URL (local) | `http://localhost:8000/ai/v1` |
| Content-Type (JSON) | `application/json` |
| Content-Type (uploads) | `multipart/form-data` |
| Timestamps | ISO 8601 UTC (`2026-12-31T08:50:00.000Z`) |
| Entity IDs | 24-character MongoDB ObjectId strings |
| Frontend Auth Header | `Authorization: Bearer <accessToken>` |
| Internal AI Auth Header | `X-Internal-API-Key: <AI_SERVICE_API_KEY>` |

### Standard Success Envelope

```json
{
  "success": true,
  "message": "Operation completed successfully.",
  "data": {},
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "totalPages": 5
  }
}
```

> `meta` is included only on paginated list responses.

### Standard Error Envelope (Backend & AI Service)

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "One or more fields are invalid.",
    "details": [
      {
        "field": "cropType",
        "issue": "cropType is required."
      }
    ]
  },
  "requestId": "req_9f2a1c4b"
}
```

### Standard Error Codes

| HTTP Status | `error.code` | Meaning |
| --- | --- | --- |
| `400` | `VALIDATION_ERROR` | Invalid request body, query params, or file metadata |
| `401` | `UNAUTHORIZED` | Missing, invalid, or expired JWT / internal API key |
| `403` | `FORBIDDEN` | Authenticated user lacks role or resource ownership |
| `404` | `NOT_FOUND` | Requested claim, document, report, or route not found |
| `409` | `CONFLICT` | Duplicate email or invalid claim state transition |
| `413` | `FILE_TOO_LARGE` | Uploaded file exceeds `MAX_FILE_SIZE_MB` (default `10 MB`) |
| `415` | `UNSUPPORTED_MEDIA_TYPE` | File MIME type/extension not allowed |
| `422` | `AI_SCHEMA_VALIDATION_ERROR` | AI service input/output failed structured validation |
| `502` | `AI_SERVICE_ERROR` | AI service returned an error response |
| `504` | `AI_SERVICE_TIMEOUT` | AI service did not respond within `AI_REQUEST_TIMEOUT_MS` |
| `500` | `INTERNAL_SERVER_ERROR` | Unexpected server error |

---

## 2. Shared Enums

### User Roles (`role`)
- `farmer`
- `reviewer`

### Claim Statuses (`status`)
- `draft`
- `submitted`
- `under_investigation`
- `missing_evidence`
- `investigation_completed`
- `grievance_drafted`
- `under_review`
- `resolved`
- `closed`

### Document Types (`documentType`)
Allowed upload formats: `.pdf` (`application/pdf`), `.jpg`/`.jpeg` (`image/jpeg`), `.png` (`image/png`). Max `10 MB` per file, max `10` files per upload request.

- `policy_document`
- `rejection_letter`
- `claim_application`
- `land_record`
- `crop_loss_photo`
- `weather_report`
- `inspection_report`
- `bank_or_receipt`
- `other`

### Severity / Priority Levels
- `low` | `medium` | `high`

### Timeline Event Types (`eventType`)
- `claim_created`
- `claim_submitted`
- `document_uploaded`
- `document_deleted`
- `ai_investigation_started`
- `ai_investigation_completed`
- `ai_investigation_failed`
- `missing_evidence_flagged`
- `grievance_generated`
- `grievance_downloaded`
- `reviewer_assigned`
- `reviewer_note_added`
- `status_changed`

---

## 3. Frontend → Backend Endpoints (`/api/v1`)

### 3.1 Health Check

#### `GET /api/v1/health`
- **Auth:** Public
- **Response `200`:**
```json
{
  "success": true,
  "message": "CropShield AI Backend is running.",
  "data": {
    "service": "backend",
    "status": "ok",
    "environment": "development",
    "mockAi": true,
    "timestamp": "2026-12-31T08:50:00.000Z"
  }
}
```

---

### 3.2 Authentication

#### `POST /api/v1/auth/register`
- **Auth:** Public
- **Request:**
```json
{
  "fullName": "Ramesh Kumar",
  "email": "ramesh@example.com",
  "password": "StrongPassword123!",
  "phone": "+919876543210",
  "role": "farmer",
  "location": {
    "state": "Maharashtra",
    "district": "Pune",
    "village": "Baramati"
  }
}
```
> Note: Self-registration should default to `farmer`. Restrict or seed `reviewer` accounts via admin/database seed if desired in production.
- **Response `201`:**
```json
{
  "success": true,
  "message": "Account registered successfully.",
  "data": {
    "user": {
      "id": "6773a1b2c3d4e5f600000001",
      "fullName": "Ramesh Kumar",
      "email": "ramesh@example.com",
      "phone": "+919876543210",
      "role": "farmer",
      "location": {
        "state": "Maharashtra",
        "district": "Pune",
        "village": "Baramati"
      },
      "createdAt": "2026-12-31T08:50:00.000Z"
    },
    "accessToken": "<jwt-token>",
    "expiresIn": "1d"
  }
}
```

#### `POST /api/v1/auth/login`
- **Auth:** Public
- **Request:**
```json
{
  "email": "ramesh@example.com",
  "password": "StrongPassword123!"
}
```
- **Response `200`:** Same `data` shape as `/auth/register`.

#### `GET /api/v1/auth/me`
- **Auth:** `Bearer` token
- **Response `200`:**
```json
{
  "success": true,
  "data": {
    "id": "6773a1b2c3d4e5f600000001",
    "fullName": "Ramesh Kumar",
    "email": "ramesh@example.com",
    "phone": "+919876543210",
    "role": "farmer",
    "location": {
      "state": "Maharashtra",
      "district": "Pune",
      "village": "Baramati"
    },
    "createdAt": "2026-12-31T08:50:00.000Z"
  }
}
```

#### `POST /api/v1/auth/logout`
- **Auth:** `Bearer` token
- **Response `200`:**
```json
{
  "success": true,
  "message": "Logged out successfully.",
  "data": null
}
```

---

### 3.3 Claims Management

#### `POST /api/v1/claims`
- **Auth:** `farmer`
- **Request:**
```json
{
  "policyNumber": "PMFBY-2026-MH-10293",
  "insurerName": "Example Crop Insurance Co.",
  "season": "Kharif 2026",
  "cropType": "Soybean",
  "landAreaAcres": 3.5,
  "lossDate": "2026-09-14",
  "lossCause": "Unseasonal heavy rainfall",
  "claimedAmount": 45000,
  "rejectionReasonStated": "Delayed loss intimation beyond 72 hours",
  "description": "Field remained submerged for 4 days after heavy rainfall.",
  "location": {
    "state": "Maharashtra",
    "district": "Pune",
    "village": "Baramati",
    "surveyNumber": "142/B"
  }
}
```
- **Response `201`:**
```json
{
  "success": true,
  "message": "Claim draft created.",
  "data": {
    "id": "6773a1b2c3d4e5f600000101",
    "claimReference": "CS-2026-000101",
    "farmerId": "6773a1b2c3d4e5f600000001",
    "assignedReviewerId": null,
    "status": "draft",
    "policyNumber": "PMFBY-2026-MH-10293",
    "insurerName": "Example Crop Insurance Co.",
    "season": "Kharif 2026",
    "cropType": "Soybean",
    "landAreaAcres": 3.5,
    "lossDate": "2026-09-14",
    "lossCause": "Unseasonal heavy rainfall",
    "claimedAmount": 45000,
    "rejectionReasonStated": "Delayed loss intimation beyond 72 hours",
    "description": "Field remained submerged for 4 days after heavy rainfall.",
    "location": {
      "state": "Maharashtra",
      "district": "Pune",
      "village": "Baramati",
      "surveyNumber": "142/B"
    },
    "documentCount": 0,
    "missingEvidenceCount": 0,
    "latestInvestigationId": null,
    "latestGrievanceId": null,
    "createdAt": "2026-12-31T08:55:00.000Z",
    "updatedAt": "2026-12-31T08:55:00.000Z"
  }
}
```

#### `GET /api/v1/claims`
- **Auth:** `farmer` (own claims only) or `reviewer` (all/assigned claims)
- **Query params:** `status`, `search`, `page` (default `1`), `limit` (default `10`), `sortBy` (default `updatedAt`), `sortOrder` (`asc|desc`, default `desc`)
- **Response `200`:** `data` is an array of claim summary objects + `meta` pagination.

#### `GET /api/v1/claims/:claimId`
- **Auth:** Claim owner (`farmer`) or `reviewer`
- **Response `200`:** Full claim object plus `documents[]`, `latestInvestigation` summary, and `latestGrievance` summary (nullable if none exist yet).

#### `PATCH /api/v1/claims/:claimId`
- **Auth:** Claim owner (`farmer`) — allowed while `status` is `draft` or `missing_evidence`
- **Request:** Partial subset of fields from `POST /api/v1/claims`
- **Response `200`:** Updated claim object.

#### `POST /api/v1/claims/:claimId/submit`
- **Auth:** Claim owner (`farmer`)
- **Response `200`:** Claim object with `status: "submitted"`. Requires at least `policy_document` and `rejection_letter` (configurable rule enforced by Backend).

#### `PATCH /api/v1/claims/:claimId/status`
- **Auth:** `reviewer`
- **Request:**
```json
{
  "status": "under_review",
  "reason": "Escalated after verifying missing weather report."
}
```
- **Response `200`:** Updated claim object.

#### `GET /api/v1/claims/:claimId/timeline`
- **Auth:** Claim owner (`farmer`) or `reviewer`
- **Response `200`:**
```json
{
  "success": true,
  "data": [
    {
      "id": "6773a1b2c3d4e5f600000501",
      "claimId": "6773a1b2c3d4e5f600000101",
      "eventType": "claim_created",
      "title": "Claim draft created",
      "description": "Farmer initiated claim CS-2026-000101.",
      "actor": {
        "userId": "6773a1b2c3d4e5f600000001",
        "role": "farmer",
        "name": "Ramesh Kumar"
      },
      "metadata": {},
      "createdAt": "2026-12-31T08:55:00.000Z"
    }
  ]
}
```

#### `POST /api/v1/claims/:claimId/notes`
- **Auth:** `reviewer`
- **Request:**
```json
{
  "content": "Verified survey number matches the land record PDF.",
  "visibility": "shared"
}
```
> `visibility`: `"internal"` (reviewers only) or `"shared"` (visible to farmer).
- **Response `201`:** Created note object.

---

### 3.4 Document Uploads

#### `POST /api/v1/claims/:claimId/documents`
- **Auth:** Claim owner (`farmer`)
- **Content-Type:** `multipart/form-data`
- **Form fields:**
  - `files`: one or more files (`.pdf`, `.jpg`, `.jpeg`, `.png`, max `10 MB` each)
  - `documentType`: one of the `Document Types` enum (or JSON array `documentTypes` aligned by index)
  - `description` (optional string)
- **Response `201`:**
```json
{
  "success": true,
  "message": "Documents uploaded successfully.",
  "data": [
    {
      "id": "6773a1b2c3d4e5f600000201",
      "claimId": "6773a1b2c3d4e5f600000101",
      "documentType": "rejection_letter",
      "originalName": "rejection-notice.pdf",
      "mimeType": "application/pdf",
      "sizeBytes": 248310,
      "description": "Insurer rejection notice dated 2026-10-02",
      "uploadedBy": "6773a1b2c3d4e5f600000001",
      "downloadUrl": "/api/v1/claims/6773a1b2c3d4e5f600000101/documents/6773a1b2c3d4e5f600000201/download",
      "uploadedAt": "2026-12-31T08:58:00.000Z"
    }
  ]
}
```

#### `GET /api/v1/claims/:claimId/documents`
- **Auth:** Claim owner (`farmer`) or `reviewer`
- **Response `200`:** `data` is an array of document metadata objects.

#### `GET /api/v1/claims/:claimId/documents/:documentId/download`
- **Auth:** Claim owner (`farmer`) or `reviewer` (also accessible internally by AI Service via short-lived token or `X-Internal-API-Key`)
- **Response `200`:** File binary stream with proper `Content-Type` and `Content-Disposition`.

#### `DELETE /api/v1/claims/:claimId/documents/:documentId`
- **Auth:** Claim owner (`farmer`) while claim is `draft` or `missing_evidence`
- **Response `200`:**
```json
{
  "success": true,
  "message": "Document removed.",
  "data": { "deletedId": "6773a1b2c3d4e5f600000201" }
}
```

---

### 3.5 AI Investigation & Missing Evidence

#### `POST /api/v1/claims/:claimId/investigations`
- **Auth:** Claim owner (`farmer`) or `reviewer`
- **Request (optional overrides):**
```json
{
  "forceReanalysis": false
}
```
- **Behavior:** Backend sets status to `under_investigation`, calls `POST /ai/v1/investigations/analyze` (or uses mock response when `USE_MOCK_AI=true`), persists result in `investigations`, updates claim status (`missing_evidence` if required items are missing, otherwise `investigation_completed`), and logs timeline events.
- **Response `200`:** Investigation object (matches Section 4.4 response structure + MongoDB `id`, `claimId`, `isMock`, `createdAt`).

#### `GET /api/v1/claims/:claimId/investigations/latest`
- **Auth:** Claim owner (`farmer`) or `reviewer`
- **Response `200`:** Latest investigation object (or `404` if none has been run yet).

#### `GET /api/v1/claims/:claimId/investigations`
- **Auth:** Claim owner (`farmer`) or `reviewer`
- **Response `200`:** Array of investigation versions sorted newest first.

#### `GET /api/v1/claims/:claimId/missing-evidence`
- **Auth:** Claim owner (`farmer`) or `reviewer`
- **Response `200`:**
```json
{
  "success": true,
  "data": [
    {
      "itemId": "me_001",
      "documentType": "weather_report",
      "title": "Certified Local Rainfall / Weather Report",
      "reason": "Policy clause 4.2 requires local meteorological station confirmation for excess rainfall claims.",
      "policyClauseRef": "Clause 4.2(b)",
      "priority": "high",
      "status": "pending",
      "linkedDocumentId": null
    }
  ]
}
```

#### `PATCH /api/v1/claims/:claimId/missing-evidence/:itemId`
- **Auth:** Claim owner (`farmer`: can link uploaded document & mark `submitted`) or `reviewer` (can mark `verified` or `waived`)
- **Request:**
```json
{
  "status": "submitted",
  "linkedDocumentId": "6773a1b2c3d4e5f600000205"
}
```
> Allowed statuses: `pending` | `submitted` | `verified` | `waived`.
- **Response `200`:** Updated missing evidence item.

---

### 3.6 Grievance Reports

#### `POST /api/v1/claims/:claimId/grievance`
- **Auth:** Claim owner (`farmer`) or `reviewer`
- **Request:**
```json
{
  "tone": "formal",
  "additionalFarmerNotes": "I informed the local agricultural officer by phone on 2026-09-15."
}
```
- **Response `201`:**
```json
{
  "success": true,
  "message": "Grievance draft generated.",
  "data": {
    "id": "6773a1b2c3d4e5f600000401",
    "claimId": "6773a1b2c3d4e5f600000101",
    "investigationId": "6773a1b2c3d4e5f600000301",
    "version": 1,
    "subject": "Grievance Against Rejection of Crop Insurance Claim CS-2026-000101",
    "recipient": "Grievance Redressal Officer, Example Crop Insurance Co.",
    "summary": "Formal request for reconsideration with supporting policy citations.",
    "bodyMarkdown": "# Grievance Letter\n\n...",
    "referencedEvidence": [
      {
        "documentId": "6773a1b2c3d4e5f600000201",
        "fileName": "rejection-notice.pdf",
        "excerpt": "Claim rejected due to delayed intimation beyond 72 hours."
      }
    ],
    "policyCitations": [
      {
        "clauseId": "Clause 4.2(b)",
        "policyName": "PMFBY Operational Guidelines",
        "excerpt": "Exceptions apply where communication infrastructure is disrupted."
      }
    ],
    "isMock": true,
    "createdAt": "2026-12-31T09:10:00.000Z"
  }
}
```

#### `GET /api/v1/claims/:claimId/grievance/latest`
- **Auth:** Claim owner (`farmer`) or `reviewer`
- **Response `200`:** Latest grievance report object.

#### `GET /api/v1/claims/:claimId/grievance/:reportId/download`
- **Auth:** Claim owner (`farmer`) or `reviewer`
- **Query param:** `format=pdf|txt|json` (default `pdf`)
- **Response `200`:** File download stream (`application/pdf`, `text/plain`, or `application/json`). Logs `grievance_downloaded` timeline event.

---

### 3.7 Reviewer Dashboard

#### `GET /api/v1/reviewer/dashboard`
- **Auth:** `reviewer` only
- **Response `200`:**
```json
{
  "success": true,
  "data": {
    "counts": {
      "totalClaims": 24,
      "underInvestigation": 3,
      "missingEvidence": 7,
      "investigationCompleted": 6,
      "underReview": 5,
      "resolved": 3
    },
    "recentClaims": []
  }
}
```

---

## 4. Backend → AI Service Endpoints (`/ai/v1`)

All `/ai/v1/*` endpoints (except `/health`) require the header:
`X-Internal-API-Key: <AI_SERVICE_API_KEY>`

### 4.1 Health Check

#### `GET /health`
- **Auth:** Public (internal network)
- **Response `200`:**
```json
{
  "success": true,
  "message": "CropShield AI Service is running.",
  "data": {
    "service": "ai-service",
    "status": "ok",
    "environment": "development",
    "mockMode": true,
    "timestamp": "2026-12-31T08:50:00.000Z"
  }
}
```

### 4.2 Policy Extraction & Knowledge Base Ingestion

#### `POST /ai/v1/policies/extract`
- **Content-Type:** `multipart/form-data`
- **Fields:** `file` (PDF/image), `policyName`, `insurerName`, `season`
- **Response `200`:** Structured extracted policy metadata, eligibility rules, deadlines, required documents, and clause list.

#### `POST /ai/v1/policies/ingest`
- **Content-Type:** `multipart/form-data`
- **Fields:** `file` (PDF/image), `policyId`, `policyName`, `version`, `metadata` (JSON string)
- **Response `200`:**
```json
{
  "success": true,
  "data": {
    "policyId": "pmfby-2026",
    "chunksIndexed": 48,
    "vectorStoreStatus": "indexed",
    "isMock": true
  }
}
```

### 4.3 Individual Document Extraction

#### `POST /ai/v1/documents/extract`
- **Content-Type:** `multipart/form-data`
- **Fields:** `file` (PDF/image), `documentId`, `documentType`
- **Response `200`:**
```json
{
  "success": true,
  "data": {
    "documentId": "6773a1b2c3d4e5f600000201",
    "documentType": "rejection_letter",
    "extractedText": "Raw extracted text...",
    "pageCount": 2,
    "keyFields": {
      "claimReference": "PMFBY-2026-MH-10293",
      "rejectionDate": "2026-10-02",
      "statedReasons": ["Delayed loss intimation beyond 72 hours"]
    },
    "warnings": [],
    "isMock": true
  }
}
```

### 4.4 Core Claim Investigation Analysis

#### `POST /ai/v1/investigations/analyze`
- **Content-Type:** `application/json`
- **Request:**
```json
{
  "claimId": "6773a1b2c3d4e5f600000101",
  "claimReference": "CS-2026-000101",
  "claimDetails": {
    "policyNumber": "PMFBY-2026-MH-10293",
    "insurerName": "Example Crop Insurance Co.",
    "season": "Kharif 2026",
    "cropType": "Soybean",
    "landAreaAcres": 3.5,
    "lossDate": "2026-09-14",
    "lossCause": "Unseasonal heavy rainfall",
    "claimedAmount": 45000,
    "rejectionReasonStated": "Delayed loss intimation beyond 72 hours",
    "description": "Field remained submerged for 4 days after heavy rainfall.",
    "location": {
      "state": "Maharashtra",
      "district": "Pune",
      "village": "Baramati",
      "surveyNumber": "142/B"
    }
  },
  "documents": [
    {
      "documentId": "6773a1b2c3d4e5f600000201",
      "documentType": "rejection_letter",
      "fileName": "rejection-notice.pdf",
      "mimeType": "application/pdf",
      "fileUrl": "http://localhost:5000/api/v1/claims/6773a1b2c3d4e5f600000101/documents/6773a1b2c3d4e5f600000201/download"
    }
  ]
}
```
- **Response `200`:**
```json
{
  "success": true,
  "data": {
    "summary": "Brief objective summary of rejection grounds versus policy and submitted evidence.",
    "rejectionAnalysis": {
      "statedReasons": ["Delayed loss intimation beyond 72 hours"],
      "clarityAssessment": "partial",
      "notes": "Letter cites intimation deadline without referencing supporting timestamp logs."
    },
    "policyComparisons": [
      {
        "requirement": "Loss intimation timeline",
        "policyClauseRef": "Clause 4.1",
        "policyExcerpt": "Exact retrieved excerpt from policy knowledge base.",
        "evidenceStatus": "partial",
        "supportingDocumentIds": ["6773a1b2c3d4e5f600000201"],
        "analysis": "Explanation of how submitted evidence aligns or falls short."
      }
    ],
    "missingEvidence": [
      {
        "itemId": "me_001",
        "documentType": "weather_report",
        "title": "Certified Local Rainfall / Weather Report",
        "reason": "Needed to corroborate excess rainfall on 2026-09-14.",
        "policyClauseRef": "Clause 4.2(b)",
        "priority": "high"
      }
    ],
    "inconsistencies": [
      {
        "inconsistencyId": "inc_001",
        "severity": "medium",
        "title": "Missing timestamp proof for intimation date",
        "description": "Rejection letter states late intimation but does not cite acknowledgement date.",
        "evidenceReferences": [
          {
            "documentId": "6773a1b2c3d4e5f600000201",
            "fileName": "rejection-notice.pdf",
            "page": 1,
            "excerpt": "Intimation received after prescribed window."
          }
        ]
      }
    ],
    "recommendations": [
      "Obtain certified rainfall data for Baramati covering 2026-09-14 to 2026-09-18.",
      "Attach call log or acknowledgement slip if intimation was made within 72 hours."
    ],
    "modelMetadata": {
      "provider": "mock",
      "model": "mock-v1",
      "promptVersion": "1.0.0",
      "ragTopK": 5,
      "isMock": true
    },
    "generatedAt": "2026-12-31T09:05:00.000Z"
  }
}
```

### 4.5 Grievance Draft Generation

#### `POST /ai/v1/grievances/generate`
- **Content-Type:** `application/json`
- **Request:**
```json
{
  "claimId": "6773a1b2c3d4e5f600000101",
  "claimReference": "CS-2026-000101",
  "farmerName": "Ramesh Kumar",
  "insurerName": "Example Crop Insurance Co.",
  "policyNumber": "PMFBY-2026-MH-10293",
  "tone": "formal",
  "additionalFarmerNotes": "I informed the local agricultural officer by phone on 2026-09-15.",
  "investigationResult": {}
}
```
- **Response `200`:**
```json
{
  "success": true,
  "data": {
    "subject": "Grievance Against Rejection of Crop Insurance Claim CS-2026-000101",
    "recipient": "Grievance Redressal Officer, Example Crop Insurance Co.",
    "summary": "Structured grievance draft requesting reconsideration.",
    "bodyMarkdown": "# Grievance Letter\n\n...",
    "referencedEvidence": [
      {
        "documentId": "6773a1b2c3d4e5f600000201",
        "fileName": "rejection-notice.pdf",
        "excerpt": "Claim rejected due to delayed intimation beyond 72 hours."
      }
    ],
    "policyCitations": [
      {
        "clauseId": "Clause 4.2(b)",
        "policyName": "PMFBY Operational Guidelines",
        "excerpt": "Exceptions apply where communication infrastructure is disrupted."
      }
    ],
    "modelMetadata": {
      "provider": "mock",
      "model": "mock-v1",
      "promptVersion": "1.0.0",
      "isMock": true
    },
    "generatedAt": "2026-12-31T09:10:00.000Z"
  }
}
```

---

## 5. Error Handling Across Modules

- **AI Service** validates all requests and responses with Pydantic and returns the Standard Error Envelope on `401`, `422`, or `500`.
- **Backend** catches AI timeouts (`504`) and AI errors (`502`), logs an `ai_investigation_failed` timeline event, avoids corrupting existing claim data, and returns the Standard Error Envelope to the Frontend.
- **Frontend** inspects `response.success === false` and displays `error.message` (plus field-level `error.details` where present).
