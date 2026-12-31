export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

export const USE_MOCK_API =
  String(import.meta.env.VITE_USE_MOCK_API ?? "true").toLowerCase() === "true";

export const MAX_FILE_SIZE_MB = Number(
  import.meta.env.VITE_MAX_FILE_SIZE_MB || 10
);

export const ALLOWED_DOCUMENT_TYPES = [
  "policy_document",
  "rejection_letter",
  "claim_application",
  "land_record",
  "crop_loss_photo",
  "weather_report",
  "inspection_report",
  "bank_or_receipt",
  "other",
];

export const CLAIM_STATUSES = [
  "draft",
  "submitted",
  "under_investigation",
  "missing_evidence",
  "investigation_completed",
  "grievance_drafted",
  "under_review",
  "resolved",
  "closed",
];
