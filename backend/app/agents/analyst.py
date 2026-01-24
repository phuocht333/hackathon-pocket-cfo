"""
Analyst Agent: Analyzes spending patterns and generates insights.
Single Responsibility: Financial analysis and insight generation only.
"""

import json
from collections import defaultdict
from decimal import Decimal

import google.generativeai as genai
from opik import track

from app.agents.base import BaseAgent
from app.agents.prompts import ANALYST_SYSTEM_PROMPT
from app.schemas.bill import Bill
from app.schemas.insight import (
    CategorySpending,
    Insight,
    InsightType,
    SpendingAnalysis,
)


class AnalystAgent(BaseAgent[list[Bill], SpendingAnalysis]):
    """
    The Analyst agent analyzes a collection of bills and generates insights.
    
    Input: List of Bill objects
    Output: SpendingAnalysis with category breakdown and insights
    """
    
    @property
    def name(self) -> str:
        return "Analyst"
    
    @property
    def system_prompt(self) -> str:
        return ANALYST_SYSTEM_PROMPT
    
    def _format_input(self, input_data: list[Bill]) -> str:
        """Format bills data for the LLM."""
        if not input_data:
            return "No bills to analyze."
        
        # Create a summary of bills for the LLM
        bills_summary = []
        for bill in input_data:
            bills_summary.append({
                "id": bill.id,
                "merchant": bill.merchant,
                "amount": float(bill.amount),
                "category": bill.category.value,
                "date": bill.bill_date.isoformat() if hasattr(bill.bill_date, 'isoformat') else str(bill.bill_date),
                "is_recurring": bill.is_recurring,
                "description": bill.description,
            })
        
        return f"""Please analyze the following bills and generate financial insights:

Bills Data:
{json.dumps(bills_summary, indent=2)}

Generate insights about:
1. Spending trends
2. Anomalies or unusual charges
3. Potential waste or unnecessary expenses
4. Opportunities to save money

Respond with a JSON object containing a list of insights."""
    
    def _parse_response(self, response: str) -> list[Insight]:
        """Parse LLM JSON response into list of Insights."""
        # Clean response
        cleaned = response.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("```")[1]
            if cleaned.startswith("json"):
                cleaned = cleaned[4:]
        cleaned = cleaned.strip()
        
        # Parse JSON
        data = json.loads(cleaned)
        
        # Handle both {insights: [...]} and [...] formats
        insights_data = data.get("insights", data) if isinstance(data, dict) else data
        
        insights = []
        for item in insights_data:
            try:
                insight = Insight(
                    type=InsightType(item.get("type", "opportunity")),
                    title=item.get("title", "Insight"),
                    description=item.get("description", ""),
                    impact_amount=Decimal(str(item.get("impact_amount", 0))) if item.get("impact_amount") else None,
                    action_suggestion=item.get("action_suggestion"),
                    confidence=float(item.get("confidence", 0.8)),
                    related_bills=item.get("related_bills", []),
                )
                insights.append(insight)
            except (ValueError, TypeError):
                continue
        
        return insights
    
    def _calculate_category_breakdown(self, bills: list[Bill]) -> list[CategorySpending]:
        """Calculate spending breakdown by category."""
        category_totals: dict[str, dict] = defaultdict(lambda: {"total": Decimal("0"), "count": 0})
        
        for bill in bills:
            cat = bill.category.value
            category_totals[cat]["total"] += bill.amount
            category_totals[cat]["count"] += 1
        
        total_spending = sum(data["total"] for data in category_totals.values())
        
        breakdown = []
        for category, data in sorted(
            category_totals.items(), 
            key=lambda x: x[1]["total"], 
            reverse=True
        ):
            percentage = (float(data["total"]) / float(total_spending) * 100) if total_spending > 0 else 0
            breakdown.append(CategorySpending(
                category=category,
                total=data["total"],
                percentage=round(percentage, 2),
                count=data["count"],
            ))
        
        return breakdown
    
    @track(name="analyst_analyze")
    def run(self, input_data: list[Bill]) -> SpendingAnalysis:
        """
        Analyze bills and generate spending analysis with insights.
        
        Args:
            input_data: List of Bill objects to analyze
            
        Returns:
            SpendingAnalysis with breakdown and insights
        """
        if not input_data:
            return SpendingAnalysis(
                total_spending=Decimal("0"),
                bill_count=0,
                category_breakdown=[],
                insights=[],
            )
        
        # Calculate basic statistics
        total_spending = sum(bill.amount for bill in input_data)
        category_breakdown = self._calculate_category_breakdown(input_data)
        
        # Get dates for period
        dates = [bill.bill_date for bill in input_data if bill.bill_date]
        period_start = min(dates).isoformat() if dates else None
        period_end = max(dates).isoformat() if dates else None
        
        # Generate insights using LLM
        formatted_input = self._format_input(input_data)
        raw_response = self._call_llm(formatted_input)
        insights = self._parse_response(raw_response)
        
        return SpendingAnalysis(
            total_spending=total_spending,
            bill_count=len(input_data),
            category_breakdown=category_breakdown,
            insights=insights,
            period_start=period_start,
            period_end=period_end,
        )
