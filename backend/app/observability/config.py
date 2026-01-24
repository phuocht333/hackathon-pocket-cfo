"""
Opik configuration and client management.
"""

from functools import lru_cache

import opik
from opik import Opik

from app.core.config import get_settings


def configure_opik() -> None:
    """
    Configure Opik with settings from environment.
    Should be called once at application startup.
    """
    import os
    settings = get_settings()
    
    if not settings.opik_api_key:
        print("⚠️ OPIK_API_KEY not set. Opik tracing will be disabled.")
        return
    
    # Set project name via environment variable
    os.environ["OPIK_PROJECT_NAME"] = settings.opik_project_name
    
    opik.configure(
        api_key=settings.opik_api_key,
        workspace=settings.opik_workspace,
    )
    
    print(f"✅ Opik configured:")
    print(f"   - Project: {settings.opik_project_name}")
    print(f"   - Workspace: {settings.opik_workspace}")


@lru_cache
def get_opik_client() -> Opik:
    """
    Get or create Opik client singleton.
    Uses lru_cache to ensure single instance.
    """
    settings = get_settings()
    
    return Opik(
        api_key=settings.opik_api_key,
        workspace=settings.opik_workspace,
        project_name=settings.opik_project_name,
    )
