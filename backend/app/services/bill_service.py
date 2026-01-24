"""
Bill Service: Handles bill processing business logic.
Coordinates between agents and data storage.
"""

from datetime import datetime
from uuid import uuid4

import google.generativeai as genai
from opik import track

from app.agents.auditor import AuditorAgent
from app.agents.analyst import AnalystAgent
from app.schemas.bill import Bill, BillCreate, BillExtraction
from app.schemas.insight import SpendingAnalysis


class BillService:
    """
    Service for managing bills.
    
    Responsibilities:
    - Process raw bill content through Auditor agent
    - Store and retrieve bills
    - Trigger analysis through Analyst agent
    """
    
    def __init__(self, model: genai.GenerativeModel) -> None:
        """
        Initialize the bill service.
        
        Args:
            model: Gemini GenerativeModel instance
        """
        self.auditor = AuditorAgent(model=model)
        self.analyst = AnalystAgent(model=model)
        
        # In-memory storage (replace with database in production)
        self._bills: dict[str, Bill] = {}
    
    @track(name="process_bill")
    def process_bill(self, bill_create: BillCreate) -> Bill:
        """
        Process raw bill content and create a Bill record.
        
        Args:
            bill_create: BillCreate schema with raw content
            
        Returns:
            Processed Bill with extracted data
        """
        # Extract structured data using Auditor agent
        extraction: BillExtraction = self.auditor.run(bill_create.raw_content)
        
        # Create Bill record
        bill_id = str(uuid4())
        bill = Bill(
            id=bill_id,
            raw_content=bill_create.raw_content,
            source=bill_create.source,
            created_at=datetime.utcnow().isoformat(),
            merchant=extraction.merchant,
            amount=extraction.amount,
            currency=extraction.currency,
            bill_date=extraction.bill_date,
            due_date=extraction.due_date,
            category=extraction.category,
            description=extraction.description,
            is_recurring=extraction.is_recurring,
            confidence=extraction.confidence,
        )
        
        # Store bill
        self._bills[bill_id] = bill
        
        return bill
    
    def get_bill(self, bill_id: str) -> Bill | None:
        """Get a bill by ID."""
        return self._bills.get(bill_id)
    
    def get_all_bills(self) -> list[Bill]:
        """Get all bills."""
        return list(self._bills.values())
    
    def delete_bill(self, bill_id: str) -> bool:
        """Delete a bill by ID."""
        if bill_id in self._bills:
            del self._bills[bill_id]
            return True
        return False
    
    @track(name="analyze_spending")
    def analyze_spending(self) -> SpendingAnalysis:
        """
        Analyze all bills and generate insights.
        
        Returns:
            SpendingAnalysis with breakdown and insights
        """
        bills = self.get_all_bills()
        return self.analyst.run(bills)
