"""
Auditor Agent: Extracts structured data from raw bill content.
Single Responsibility: Bill parsing and data extraction only.
"""

import json
from datetime import date
from decimal import Decimal

import google.generativeai as genai
from opik import track

from app.agents.base import BaseAgent
from app.agents.prompts import AUDITOR_SYSTEM_PROMPT
from app.schemas.bill import BillCategory, BillExtraction


class AuditorAgent(BaseAgent[str, BillExtraction]):
    """
    The Auditor agent parses raw bill text and extracts structured data.
    
    Input: Raw bill content (email text, receipt text, etc.)
    Output: BillExtraction with merchant, amount, date, category, etc.
    """
    
    @property
    def name(self) -> str:
        return "Auditor"
    
    @property
    def system_prompt(self) -> str:
        return AUDITOR_SYSTEM_PROMPT
    
    def _format_input(self, input_data: str) -> str:
        """Format raw bill content for the LLM."""
        return f"""Please extract structured data from the following bill/receipt:

---
{input_data}
---

Respond with a JSON object containing: merchant, amount, currency, bill_date, due_date, category, description, is_recurring, confidence"""
    
    def _parse_response(self, response: str) -> BillExtraction:
        """Parse LLM JSON response into BillExtraction schema."""
        # Clean response (remove markdown code blocks if present)
        cleaned = response.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("```")[1]
            if cleaned.startswith("json"):
                cleaned = cleaned[4:]
        cleaned = cleaned.strip()
        
        # Parse JSON
        data = json.loads(cleaned)
        
        # Convert to BillExtraction with validation
        return BillExtraction(
            merchant=data.get("merchant", "Unknown"),
            amount=Decimal(str(data.get("amount", 0))),
            currency=data.get("currency", "USD"),
            bill_date=self._parse_date(data.get("bill_date")),
            due_date=self._parse_date(data.get("due_date")) if data.get("due_date") else None,
            category=self._parse_category(data.get("category", "other")),
            description=data.get("description"),
            is_recurring=data.get("is_recurring", False),
            confidence=float(data.get("confidence", 0.8)),
        )
    
    @staticmethod
    def _parse_date(date_str: str | None) -> date:
        """Parse date string to date object."""
        if not date_str:
            return date.today()
        try:
            return date.fromisoformat(date_str)
        except ValueError:
            return date.today()
    
    @staticmethod
    def _parse_category(category_str: str) -> BillCategory:
        """Parse category string to BillCategory enum."""
        try:
            return BillCategory(category_str.lower())
        except ValueError:
            return BillCategory.OTHER
    
    @track(name="auditor_extract")
    def run(self, input_data: str) -> BillExtraction:
        """
        Extract structured data from raw bill content.
        
        Args:
            input_data: Raw bill text content
            
        Returns:
            BillExtraction with extracted and validated data
        """
        return super().run(input_data)
