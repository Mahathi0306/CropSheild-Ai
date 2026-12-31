import os
from dataclasses import dataclass
from dotenv import load_dotenv

load_dotenv()


def _as_bool(value: str | None, default: bool = True) -> bool:
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


@dataclass(frozen=True)
class Settings:
    host: str = os.getenv("AI_SERVICE_HOST", "0.0.0.0")
    port: int = int(os.getenv("AI_SERVICE_PORT", "8000"))
    environment: str = os.getenv("AI_ENVIRONMENT", "development")
    cors_origins: str = os.getenv("AI_CORS_ORIGINS", "http://localhost:5000")
    internal_api_key: str = os.getenv("AI_SERVICE_API_KEY", "")
    use_mock: bool = _as_bool(os.getenv("AI_USE_MOCK"), default=True)

    llm_provider: str = os.getenv("LLM_PROVIDER", "")
    llm_api_key: str = os.getenv("LLM_API_KEY", "")
    llm_model: str = os.getenv("LLM_MODEL", "")
    embedding_model: str = os.getenv("EMBEDDING_MODEL", "")

    raw_data_path: str = os.getenv("RAW_DATA_PATH", "./data/raw")
    processed_data_path: str = os.getenv("PROCESSED_DATA_PATH", "./data/processed")
    vector_store_path: str = os.getenv("VECTOR_STORE_PATH", "./data/vectorstore")
    chunk_size: int = int(os.getenv("CHUNK_SIZE", "1000"))
    chunk_overlap: int = int(os.getenv("CHUNK_OVERLAP", "150"))
    top_k_retrieval: int = int(os.getenv("TOP_K_RETRIEVAL", "5"))


settings = Settings()
