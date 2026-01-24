"""
FastAPI dependency injection.
Provides shared resources to route handlers.
"""

from typing import Annotated

from fastapi import Depends
import google.generativeai as genai

from app.core.config import Settings, get_settings


def get_gemini_client(settings: Annotated[Settings, Depends(get_settings)]) -> genai.GenerativeModel:
    """Create Gemini client with configured API key."""
    genai.configure(api_key=settings.gemini_api_key)
    return genai.GenerativeModel(settings.gemini_model)


# Type aliases for cleaner dependency injection
SettingsDep = Annotated[Settings, Depends(get_settings)]
GeminiClientDep = Annotated[genai.GenerativeModel, Depends(get_gemini_client)]
