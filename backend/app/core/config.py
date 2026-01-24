"""
Application configuration using Pydantic Settings.
Single source of truth for all environment variables.
"""

from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""
    
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )
    
    # Gemini
    gemini_api_key: str
    gemini_model: str = "gemini-2.0-flash"
    
    # Opik
    opik_api_key: str | None = None
    opik_workspace: str | None = None
    opik_project_name: str = "pocket-cfo"
    
    # Application
    app_env: str = "development"
    debug: bool = True
    database_url: str = "sqlite+aiosqlite:///./pocket_cfo.db"
    
    # CORS
    frontend_url: str = "http://localhost:3000"
    
    @property
    def is_development(self) -> bool:
        """Check if running in development mode."""
        return self.app_env == "development"


@lru_cache
def get_settings() -> Settings:
    """
    Get cached settings instance.
    Uses lru_cache to avoid re-reading env vars on every call.
    """
    return Settings()
