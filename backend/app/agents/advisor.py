"""
Advisor Agent: Provides conversational financial advice.
Single Responsibility: User interaction and advice generation only.
"""

import json
from typing import Any

import google.generativeai as genai
from opik import track

from app.agents.base import BaseAgent
from app.agents.prompts import ADVISOR_SYSTEM_PROMPT
from app.schemas.bill import Bill
from app.schemas.chat import ChatMessage, ChatResponse
from app.schemas.insight import SpendingAnalysis


class AdvisorInput:
    """Input container for the Advisor agent."""
    
    def __init__(
        self,
        user_message: str,
        conversation_history: list[ChatMessage] | None = None,
        bills: list[Bill] | None = None,
        analysis: SpendingAnalysis | None = None,
    ) -> None:
        self.user_message = user_message
        self.conversation_history = conversation_history or []
        self.bills = bills or []
        self.analysis = analysis


class AdvisorAgent(BaseAgent[AdvisorInput, ChatResponse]):
    """
    The Advisor agent provides conversational financial advice.
    
    Input: AdvisorInput with user message, history, and context
    Output: ChatResponse with advice and suggested actions
    """
    
    @property
    def name(self) -> str:
        return "Advisor"
    
    @property
    def system_prompt(self) -> str:
        return ADVISOR_SYSTEM_PROMPT
    
    def _format_input(self, input_data: AdvisorInput) -> str:
        """Format input with context for the LLM."""
        context_parts = []
        
        # Add spending summary if available
        if input_data.analysis and input_data.analysis.bill_count > 0:
            context_parts.append(f"""
SPENDING SUMMARY:
- Total Spending: ${input_data.analysis.total_spending:.2f}
- Bills Analyzed: {input_data.analysis.bill_count}
- Period: {input_data.analysis.period_start} to {input_data.analysis.period_end}

CATEGORY BREAKDOWN:
{self._format_categories(input_data.analysis)}

KEY INSIGHTS:
{self._format_insights(input_data.analysis)}
""")
        
        # Add recent bills context
        if input_data.bills:
            recent_bills = input_data.bills[:10]  # Limit context size
            bills_text = "\n".join([
                f"- {b.merchant}: ${b.amount:.2f} ({b.category.value}) on {b.bill_date}"
                for b in recent_bills
            ])
            context_parts.append(f"""
RECENT BILLS:
{bills_text}
""")
        
        # Build the full prompt
        context = "\n".join(context_parts) if context_parts else "No financial data available yet."
        
        return f"""CONTEXT:
{context}

USER'S QUESTION:
{input_data.user_message}

Provide helpful, actionable financial advice based on the context above."""
    
    def _format_categories(self, analysis: SpendingAnalysis) -> str:
        """Format category breakdown for context."""
        if not analysis.category_breakdown:
            return "No category data"
        return "\n".join([
            f"- {cat.category}: ${cat.total:.2f} ({cat.percentage:.1f}%)"
            for cat in analysis.category_breakdown[:5]  # Top 5 categories
        ])
    
    def _format_insights(self, analysis: SpendingAnalysis) -> str:
        """Format insights for context."""
        if not analysis.insights:
            return "No insights generated yet"
        return "\n".join([
            f"- [{i.type.value.upper()}] {i.title}: {i.description[:100]}..."
            for i in analysis.insights[:3]  # Top 3 insights
        ])
    
    def _parse_response(self, response: str) -> ChatResponse:
        """Parse LLM response into ChatResponse."""
        # Extract suggested actions (look for bullet points)
        actions = []
        for line in response.split("\n"):
            line = line.strip()
            if line.startswith("- ") or line.startswith("• "):
                # Check if it looks like an action
                action_keywords = ["consider", "try", "check", "cancel", "switch", "negotiate", "reduce"]
                if any(kw in line.lower() for kw in action_keywords):
                    actions.append(line[2:])
        
        return ChatResponse(
            message=response,
            insights_used=[],  # Will be populated by the service layer
            suggested_actions=actions[:3],  # Limit to top 3 actions
        )
    
    def _call_llm_with_history(
        self, 
        user_message: str, 
        history: list[ChatMessage]
    ) -> str:
        """Make LLM call with conversation history using Gemini."""
        # Build conversation context
        history_text = ""
        for msg in history[-10:]:  # Limit history to last 10 messages
            role = "User" if msg.role.value == "user" else "Assistant"
            history_text += f"{role}: {msg.content}\n\n"
        
        # Combine system prompt, history, and current message
        full_prompt = f"""{self.system_prompt}

---

CONVERSATION HISTORY:
{history_text}

User: {user_message}

Please provide a helpful response as the financial advisor."""

        response = self.model.generate_content(
            full_prompt,
            generation_config=genai.GenerationConfig(temperature=0.7),
        )
        return response.text or ""
    
    @track(name="advisor_chat")
    def run(self, input_data: AdvisorInput) -> ChatResponse:
        """
        Generate conversational financial advice.
        
        Args:
            input_data: AdvisorInput with message, history, and context
            
        Returns:
            ChatResponse with advice and suggested actions
        """
        # Format context into the user message
        formatted_input = self._format_input(input_data)
        
        # Call LLM with history
        raw_response = self._call_llm_with_history(
            formatted_input,
            input_data.conversation_history,
        )
        
        return self._parse_response(raw_response)