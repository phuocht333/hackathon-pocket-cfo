"""
Opik observability configuration and utilities.
Centralizes all tracing and evaluation setup.
"""

from app.observability.config import configure_opik, get_opik_client
from app.observability.evaluators import (
    ExtractionAccuracyEvaluator,
    InsightQualityEvaluator,
    AdviceSafetyEvaluator,
)

__all__ = [
    "configure_opik",
    "get_opik_client",
    "ExtractionAccuracyEvaluator",
    "InsightQualityEvaluator",
    "AdviceSafetyEvaluator",
]
