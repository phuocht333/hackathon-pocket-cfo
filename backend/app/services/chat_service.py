"""
Chat Service: Handles conversational interactions.
Coordinates between Advisor agent and context providers.
"""

import google.generativeai as genai
from opik import track

from app.agents.advisor import AdvisorAgent, AdvisorInput
from app.schemas.bill import Bill
from app.schemas.chat import ChatMessage, ChatRequest, ChatResponse
from app.schemas.insight import SpendingAnalysis


class ChatService:
    """
    Service for chat interactions.
    
    Responsibilities:
    - Process user messages through Advisor agent
    - Provide context from bills and analysis
    - Manage conversation state
    """
    
    def __init__(self, model: genai.GenerativeModel) -> None:
        """
        Initialize the chat service.
        
        Args:
            model: Gemini GenerativeModel instance
        """
        self.advisor = AdvisorAgent(model=model)
    
    @track(name="chat_interaction")
    def chat(
        self,
        request: ChatRequest,
        bills: list[Bill] | None = None,
        analysis: SpendingAnalysis | None = None,
        trace_id: str | None = None,
    ) -> ChatResponse:
        """
        Process a chat message and generate a response.
        
        Args:
            request: ChatRequest with user message and history
            bills: Optional list of bills for context
            analysis: Optional spending analysis for context
            trace_id: Optional Opik trace ID
            
        Returns:
            ChatResponse with assistant message and actions
        """
        # Build advisor input with all context
        advisor_input = AdvisorInput(
            user_message=request.message,
            conversation_history=request.conversation_history,
            bills=bills if request.include_bills_context else None,
            analysis=analysis if request.include_bills_context else None,
        )
        
        # Generate response
        response = self.advisor.run(advisor_input)
        
        # Add trace ID if provided
        response.trace_id = trace_id
        
        return response
