import dotenv from "dotenv";

dotenv.config();

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 5000),
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:5173",
  mongodbUri: process.env.MONGODB_URI || "",
  jwtSecret: process.env.JWT_SECRET || "",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d",
  uploadDir: process.env.UPLOAD_DIR || "./uploads",
  maxFileSizeMb: Number(process.env.MAX_FILE_SIZE_MB || 10),
  maxFilesPerUpload: Number(process.env.MAX_FILES_PER_UPLOAD || 10),
  aiServiceUrl: process.env.AI_SERVICE_URL || "http://localhost:8000",
  aiServiceApiKey: process.env.AI_SERVICE_API_KEY || "",
  aiRequestTimeoutMs: Number(process.env.AI_REQUEST_TIMEOUT_MS || 60000),
  useMockAi: String(process.env.USE_MOCK_AI ?? "true").toLowerCase() === "true",
};
