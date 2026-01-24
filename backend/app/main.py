"""
Pocket CFO - FastAPI Application Entry Point.
"""

from contextlib import asynccontextmanager

import opik
import google.generativeai as genai
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router
from app.core.config import get_settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan handler.
    Initializes Gemini and Opik on startup.
    """
    settings = get_settings()
    
    # Configure Gemini
    genai.configure(api_key=settings.gemini_api_key)
    print(f"✅ Gemini configured with model: {settings.gemini_model}")
    
    # Configure Opik for tracing
    # Set project name via environment variable
    import os
    os.environ["OPIK_PROJECT_NAME"] = settings.opik_project_name
    
    if settings.opik_api_key:
        opik.configure(
            api_key=settings.opik_api_key,
            workspace=settings.opik_workspace,
        )
        print(f"✅ Opik configured for project: {settings.opik_project_name}")
    else:
        print("⚠️ Opik API key not set. Tracing disabled.")
    
    yield
    
    # Cleanup on shutdown
    print("👋 Shutting down Pocket CFO")


def create_app() -> FastAPI:
    """
    Application factory.
    Creates and configures the FastAPI application.
    """
    settings = get_settings()
    
    app = FastAPI(
        title="Pocket CFO",
        description="Your AI-powered personal Chief Financial Officer",
        version="0.1.0",
        lifespan=lifespan,
        docs_url="/docs" if settings.is_development else None,
        redoc_url="/redoc" if settings.is_development else None,
    )
    
    # Configure CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[settings.frontend_url, "http://localhost:3000"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    
    # Include API routes
    app.include_router(router, prefix="/api/v1")
    
    return app


# Create app instance
app = create_app()


if __name__ == "__main__":
    import uvicorn
    
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
    )
