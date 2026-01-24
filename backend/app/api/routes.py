"""
API Routes for Pocket CFO.
All endpoints are organized under a single router.
"""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
import google.generativeai as genai

from app.core.config import Settings, get_settings
from app.core.dependencies import get_gemini_client
from app.schemas.bill import Bill, BillCreate
from app.schemas.chat import ChatRequest, ChatResponse
from app.schemas.insight import SpendingAnalysis
from app.services.bill_service import BillService
from app.services.chat_service import ChatService

router = APIRouter()

# Service instances (singleton per request lifecycle)
_bill_service: BillService | None = None
_chat_service: ChatService | None = None


def get_bill_service(
    model: Annotated[genai.GenerativeModel, Depends(get_gemini_client)],
) -> BillService:
    """Get or create BillService singleton."""
    global _bill_service
    if _bill_service is None:
        _bill_service = BillService(model=model)
    return _bill_service


def get_chat_service(
    model: Annotated[genai.GenerativeModel, Depends(get_gemini_client)],
) -> ChatService:
    """Get or create ChatService singleton."""
    global _chat_service
    if _chat_service is None:
        _chat_service = ChatService(model=model)
    return _chat_service


# Type aliases for cleaner route signatures
BillServiceDep = Annotated[BillService, Depends(get_bill_service)]
ChatServiceDep = Annotated[ChatService, Depends(get_chat_service)]


# =============================================================================
# Health Check
# =============================================================================

@router.get("/health", tags=["Health"])
async def health_check() -> dict[str, str]:
    """Health check endpoint."""
    return {"status": "healthy", "service": "pocket-cfo"}


# =============================================================================
# Bill Endpoints
# =============================================================================

@router.post(
    "/bills",
    response_model=Bill,
    status_code=status.HTTP_201_CREATED,
    tags=["Bills"],
)
async def create_bill(
    bill_create: BillCreate,
    bill_service: BillServiceDep,
) -> Bill:
    """
    Process raw bill content and create a structured bill record.
    
    The Auditor agent will extract merchant, amount, date, category, etc.
    """
    return bill_service.process_bill(bill_create)


@router.get("/bills", response_model=list[Bill], tags=["Bills"])
async def list_bills(bill_service: BillServiceDep) -> list[Bill]:
    """Get all processed bills."""
    return bill_service.get_all_bills()


@router.get("/bills/{bill_id}", response_model=Bill, tags=["Bills"])
async def get_bill(bill_id: str, bill_service: BillServiceDep) -> Bill:
    """Get a specific bill by ID."""
    bill = bill_service.get_bill(bill_id)
    if not bill:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Bill {bill_id} not found",
        )
    return bill


@router.delete(
    "/bills/{bill_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    tags=["Bills"],
)
async def delete_bill(bill_id: str, bill_service: BillServiceDep) -> None:
    """Delete a bill by ID."""
    if not bill_service.delete_bill(bill_id):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Bill {bill_id} not found",
        )


# =============================================================================
# Analysis Endpoints
# =============================================================================

@router.get("/analysis", response_model=SpendingAnalysis, tags=["Analysis"])
async def get_spending_analysis(bill_service: BillServiceDep) -> SpendingAnalysis:
    """
    Analyze all bills and generate spending insights.
    
    The Analyst agent will identify trends, anomalies, and savings opportunities.
    """
    return bill_service.analyze_spending()


# =============================================================================
# Chat Endpoints
# =============================================================================

@router.post("/chat", response_model=ChatResponse, tags=["Chat"])
async def chat(
    request: ChatRequest,
    bill_service: BillServiceDep,
    chat_service: ChatServiceDep,
) -> ChatResponse:
    """
    Send a message to the financial advisor.
    
    The Advisor agent will respond with personalized financial advice
    based on your bill history and spending patterns.
    """
    # Get context
    bills = bill_service.get_all_bills() if request.include_bills_context else None
    analysis = bill_service.analyze_spending() if request.include_bills_context and bills else None
    
    return chat_service.chat(
        request=request,
        bills=bills,
        analysis=analysis,
    )
