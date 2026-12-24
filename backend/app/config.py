import re
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parent.parent
GROQ_URL = "https://api.groq.com/openai/v1"

AgentName = Literal["cv", "job", "skill"]


@dataclass(frozen=True)
class AgentConfig:
    name: AgentName
    api_key: str
    model: str
    base_url: str


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=BACKEND_DIR / ".env", extra="ignore")

    database_url: str
    redis_url: str = "redis://localhost:6379/0"

    # Hostnames the app may be opened on. There is no login, so keep this list short.
    allowed_hosts: list[str] = ["localhost", "127.0.0.1"]

    cv_agent_api_key: str = ""
    job_agent_api_key: str = ""
    skill_agent_api_key: str = ""
    cv_agent_model: str = "openai/gpt-oss-20b"
    job_agent_model: str = "openai/gpt-oss-120b"
    skill_agent_model: str = "openai/gpt-oss-120b"
    cv_agent_base_url: str = GROQ_URL
    job_agent_base_url: str = GROQ_URL
    skill_agent_base_url: str = GROQ_URL

    llm_max_output_tokens: int = 4000
    max_document_chars: int = 12_000
    max_upload_bytes: int = 5 * 1024 * 1024

    embeddings_enabled: bool = True
    embedding_cache_dir: str = str(BACKEND_DIR / ".models")

    @field_validator("database_url")
    @classmethod
    def use_psycopg(cls, url: str) -> str:
        """Accept the plain postgresql:// links that hosts like Neon give out."""
        return re.sub(r"^postgres(ql)?://", "postgresql+psycopg://", url)

    def agent(self, name: AgentName) -> AgentConfig:
        return AgentConfig(
            name=name,
            api_key=getattr(self, f"{name}_agent_api_key"),
            model=getattr(self, f"{name}_agent_model"),
            base_url=getattr(self, f"{name}_agent_base_url"),
        )


@lru_cache
def get_settings() -> Settings:
    return Settings()
