"""
Auditor Agent Evaluation Script.

Runs experiments to measure extraction accuracy against ground truth data.
Uses Opik to track experiments and compare prompt versions.

Usage:
    python -m experiments.auditor_eval
"""

import json
import os
import sys
from pathlib import Path

# Add parent directory to path for imports
sys.path.insert(0, str(Path(__file__).parent.parent))

from dotenv import load_dotenv
import google.generativeai as genai

import opik
from opik import Opik
from opik.evaluation import evaluate
from opik.evaluation.metrics import BaseMetric, score_result

from app.agents.auditor import AuditorAgent
from app.observability.evaluators import ExtractionAccuracyEvaluator


def load_test_data() -> list[dict]:
    """Load sample bills dataset."""
    data_path = Path(__file__).parent / "data" / "sample_bills.json"
    with open(data_path) as f:
        return json.load(f)


def create_dataset(client: Opik, dataset_name: str = "auditor-eval-bills") -> opik.Dataset:
    """
    Create or get Opik dataset for evaluation.
    
    Args:
        client: Opik client
        dataset_name: Name of the dataset
        
    Returns:
        Opik Dataset object
    """
    # Load test data
    test_data = load_test_data()
    
    # Create dataset items
    items = [
        {
            "input": {"raw_content": item["raw_content"]},
            "expected_output": item["expected"],
            "metadata": {"bill_id": item["id"]},
        }
        for item in test_data
    ]
    
    # Create or update dataset
    try:
        dataset = client.create_dataset(name=dataset_name)
        dataset.insert(items)
        print(f"✅ Created dataset '{dataset_name}' with {len(items)} items")
    except Exception:
        # Dataset might already exist
        dataset = client.get_dataset(name=dataset_name)
        print(f"📂 Using existing dataset '{dataset_name}'")
    
    return dataset


def run_auditor_task(item: dict) -> dict:
    """
    Task function for Opik evaluation.
    Runs the Auditor agent on a single bill.
    
    Args:
        item: Dataset item with input and expected_output
        
    Returns:
        Extracted bill data as dict
    """
    # Configure Gemini
    genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
    model = genai.GenerativeModel(os.getenv("GEMINI_MODEL", "gemini-2.0-flash"))
    
    # Create auditor agent
    auditor = AuditorAgent(model=model)
    
    # Run extraction
    raw_content = item["input"]["raw_content"]
    result = auditor.run(raw_content)
    
    # Convert to dict for evaluation
    return {
        "merchant": result.merchant,
        "amount": float(result.amount),
        "currency": result.currency,
        "bill_date": str(result.bill_date),
        "due_date": str(result.due_date) if result.due_date else None,
        "category": result.category.value,
        "is_recurring": result.is_recurring,
        "confidence": result.confidence,
    }


def main():
    """Run Auditor evaluation experiment."""
    print("🚀 Starting Auditor Agent Evaluation")
    print("=" * 50)
    
    # Load environment variables
    load_dotenv()
    
    # Check required env vars
    if not os.getenv("GEMINI_API_KEY"):
        print("❌ GEMINI_API_KEY not set")
        sys.exit(1)
    
    # Configure Opik
    opik_api_key = os.getenv("OPIK_API_KEY")
    if opik_api_key:
        # Set project name via environment variable
        os.environ["OPIK_PROJECT_NAME"] = os.getenv("OPIK_PROJECT_NAME", "pocket-cfo")
        opik.configure(
            api_key=opik_api_key,
            workspace=os.getenv("OPIK_WORKSPACE"),
        )
        print("✅ Opik configured")
    else:
        print("⚠️ OPIK_API_KEY not set. Running without Opik tracking.")
    
    # Create Opik client
    client = Opik()
    
    # Create or get dataset
    dataset = create_dataset(client)
    
    # Define evaluation metrics
    metrics = [
        ExtractionAccuracyEvaluator(
            fields_to_check=["merchant", "amount", "bill_date", "category"]
        ),
    ]
    
    # Run evaluation
    print("\n📊 Running evaluation...")
    print("-" * 50)
    
    results = evaluate(
        experiment_name="auditor-extraction-gemini-v1",
        dataset=dataset,
        task=run_auditor_task,
        scoring_metrics=metrics,
        experiment_config={
            "model": os.getenv("GEMINI_MODEL", "gemini-2.0-flash"),
            "temperature": 0.1,
            "prompt_version": "v1",
        },
    )
    
    # Print summary
    print("\n" + "=" * 50)
    print("📈 EVALUATION SUMMARY")
    print("=" * 50)
    
    # Calculate average scores
    if results:
        avg_accuracy = sum(r.get("extraction_accuracy", 0) for r in results) / len(results)
        print(f"Average Extraction Accuracy: {avg_accuracy:.2%}")
        print(f"Total Items Evaluated: {len(results)}")
    
    print("\n✅ Evaluation complete! Check Opik dashboard for detailed results.")


if __name__ == "__main__":
    main()
