"""Chat-related Pydantic schemas."""

from enum import Enum

from pydantic import BaseModel, Field


class MessageRole(str, Enum):
    """Chat message roles."""
    
    USER = "user"
    ASSISTANT = "assistant"
    SYSTEM = "system"


class ChatMessage(BaseModel):
    """A single chat message."""
    
    role: MessageRole = Field(..., description="Message sender role")
    content: str = Field(..., description="Message content")


class ChatRequest(BaseModel):
    """Request schema for chat endpoint."""
    
    message: str = Field(..., min_length=1, description="User's message")
    conversation_history: list[ChatMessage] = Field(
        default_factory=list,
        description="Previous messages in the conversation"
    )
    include_bills_context: bool = Field(
        default=True,
        description="Whether to include bill data as context"
    )


class ChatResponse(BaseModel):
    """Response schema for chat endpoint."""
    
    message: str = Field(..., description="Assistant's response")
    insights_used: list[str] = Field(
        default_factory=list,
        description="IDs of insights referenced in the response"
    )
    suggested_actions: list[str] = Field(
        default_factory=list,
        description="Suggested follow-up actions"
    )
    trace_id: str | None = Field(
        default=None,
        description="Opik trace ID for this interaction"
    )
