"""Bill-related Pydantic schemas."""

from datetime import date
from decimal import Decimal
from enum import Enum

from pydantic import BaseModel, Field


class BillCategory(str, Enum):
    """Standardized bill categories."""
    
    UTILITIES = "utilities"
    SUBSCRIPTION = "subscription"
    FOOD = "food"
    TRANSPORT = "transport"
    SHOPPING = "shopping"
    ENTERTAINMENT = "entertainment"
    HEALTH = "health"
    INSURANCE = "insurance"
    HOUSING = "housing"
    OTHER = "other"


class BillExtraction(BaseModel):
    """
    Structured data extracted from raw bill content.
    Output of the Auditor agent.
    """
    
    merchant: str = Field(..., description="Name of the merchant/company")
    amount: Decimal = Field(..., ge=0, description="Bill amount in USD")
    currency: str = Field(default="USD", description="Currency code")
    bill_date: date = Field(..., description="Date of the bill")
    due_date: date | None = Field(default=None, description="Payment due date if available")
    category: BillCategory = Field(..., description="Categorized spending type")
    description: str | None = Field(default=None, description="Brief description of the charge")
    is_recurring: bool = Field(default=False, description="Whether this is a recurring charge")
    confidence: float = Field(
        default=1.0, 
        ge=0.0, 
        le=1.0, 
        description="Extraction confidence score"
    )


class BillCreate(BaseModel):
    """Request schema for creating a bill from raw content."""
    
    raw_content: str = Field(
        ..., 
        min_length=10,
        description="Raw bill content (email text, receipt text, etc.)"
    )
    source: str = Field(
        default="manual",
        description="Source of the bill (email, upload, manual)"
    )


class Bill(BillExtraction):
    """
    Complete bill record with metadata.
    Used for database storage and API responses.
    """
    
    id: str = Field(..., description="Unique bill identifier")
    raw_content: str = Field(..., description="Original raw content")
    source: str = Field(default="manual", description="Source of the bill")
    created_at: str = Field(..., description="ISO timestamp of creation")
    
    class Config:
        from_attributes = True
