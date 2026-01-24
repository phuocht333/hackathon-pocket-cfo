import { NextResponse } from "next/server";
import { getGeminiClient } from "@/lib/core/dependencies";
import { BillService } from "@/lib/services/bill-service";

/**
 * Analysis endpoints.
 * Handles spending analysis and insights.
 */

function getBillService(): BillService {
  const model = getGeminiClient();
  return new BillService(model);
}

/**
 * Analyze all bills and generate spending insights.
 * The Analyst agent will identify trends, anomalies, and savings opportunities.
 */
export async function GET() {
  try {
    const service = getBillService();
    const analysis = await service.analyzeSpending();
    return NextResponse.json(analysis);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to analyze spending" },
      { status: 500 }
    );
  }
}
