import express from "express";
import cors from "cors";
import { env } from "./config/env.js";

const app = express();

app.use(cors({ origin: env.corsOrigin, credentials: true }));
app.use(express.json({ limit: "2mb" }));

// Health check aligned with docs/api-contract.md
app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "CropShield AI Backend is running.",
    data: {
      service: "backend",
      status: "ok",
      environment: env.nodeEnv,
      mockAi: env.useMockAi,
      timestamp: new Date().toISOString(),
    },
  });
});

// TODO (feature/backend): Mount /api/v1/auth, /api/v1/claims, /api/v1/reviewer routes

// Standard 404 envelope
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: "NOT_FOUND",
      message: `Route not found: ${req.method} ${req.originalUrl}`,
      details: [],
    },
    requestId: null,
  });
});

// Standard error envelope
app.use((err, _req, res, _next) => {
  console.error("[backend-error]", err.message);
  res.status(err.statusCode || 500).json({
    success: false,
    error: {
      code: err.code || "INTERNAL_SERVER_ERROR",
      message: err.message || "Unexpected server error.",
      details: err.details || [],
    },
    requestId: null,
  });
});

app.listen(env.port, () => {
  console.log(
    `[CropShield AI Backend] Running on http://localhost:${env.port} (USE_MOCK_AI=${env.useMockAi})`
  );
});
