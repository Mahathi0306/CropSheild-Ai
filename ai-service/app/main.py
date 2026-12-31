from datetime import datetime, timezone
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings

app = FastAPI(
    title="CropShield AI Service",
    description="Internal AI/GenAI service for document intelligence, RAG policy retrieval, claim investigation, and grievance drafting.",
    version="0.1.0",
)

allowed_origins = [
    origin.strip()
    for origin in settings.cors_origins.split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(
    _request: Request, exc: RequestValidationError
) -> JSONResponse:
    details = [
        {"field": ".".join(str(part) for part in err.get("loc", [])), "issue": err.get("msg", "")}
        for err in exc.errors()
    ]
    return JSONResponse(
        status_code=422,
        content={
            "success": False,
            "error": {
                "code": "AI_SCHEMA_VALIDATION_ERROR",
                "message": "Request validation failed.",
                "details": details,
            },
            "requestId": None,
        },
    )


@app.get("/health")
def health_check() -> dict:
    """Health check aligned with docs/api-contract.md."""
    return {
        "success": True,
        "message": "CropShield AI Service is running.",
        "data": {
            "service": "ai-service",
            "status": "ok",
            "environment": settings.environment,
            "mockMode": settings.use_mock,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        },
    }


# TODO (feature/ai-engine): Mount /ai/v1 routers for:
#   - POST /ai/v1/policies/extract
#   - POST /ai/v1/policies/ingest
#   - POST /ai/v1/documents/extract
#   - POST /ai/v1/investigations/analyze
#   - POST /ai/v1/grievances/generate
