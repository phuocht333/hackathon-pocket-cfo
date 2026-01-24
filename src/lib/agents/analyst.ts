import { GoogleGenAI } from "@google/genai";
import { BaseAgent } from "./base";
import { ANALYST_SYSTEM_PROMPT } from "./prompts";
import { Bill } from "../schemas/bill";
import {
  startOpikTrace,
  endOpikTrace,
  logOpikEvent,
} from "../observability/opik";
import {
  CategorySpending,
  Insight,
  InsightType,
  SpendingAnalysis,
  SpendingAnalysisSchema,
} from "../schemas/insight";

/**
 * Analyst Agent: Analyzes spending patterns and generates insights.
 * Single Responsibility: Financial analysis and insight generation only.
 */
export class AnalystAgent extends BaseAgent<Bill[], SpendingAnalysis> {
  get name(): string {
    return "Analyst";
  }

  get systemPrompt(): string {
    return ANALYST_SYSTEM_PROMPT;
  }

  protected formatInput(inputData: Bill[]): string {
    if (inputData.length === 0) {
      return "No bills to analyze.";
    }

    // Create a summary of bills for the LLM
    const billsSummary = inputData.map((bill) => ({
      id: bill.id,
      merchant: bill.merchant,
      amount: bill.amount,
      category: bill.category,
      date: bill.bill_date,
      is_recurring: bill.is_recurring,
      description: bill.description,
    }));

    return `Please analyze the following bills and generate financial insights:

Bills Data:
${JSON.stringify(billsSummary, null, 2)}

Generate insights about:
1. Spending trends
2. Anomalies or unusual charges
3. Potential waste or unnecessary expenses
4. Opportunities to save money

Respond with a JSON object containing a list of insights.`;
  }

  /**
   * Parse LLM response to extract insights.
   * This is a private helper method used internally.
   */
  private async parseInsights(response: string): Promise<Insight[]> {
    // Clean response
    let cleaned = response.trim();
    if (cleaned.startsWith("```")) {
      cleaned = cleaned.split("```")[1];
      if (cleaned.startsWith("json")) {
        cleaned = cleaned.slice(4);
      }
    }
    cleaned = cleaned.trim();

    // Parse JSON
    const data = JSON.parse(cleaned);

    // Handle both {insights: [...]} and [...] formats
    const insightsData =
      data.insights && Array.isArray(data.insights) ? data.insights : Array.isArray(data) ? data : [];

    const insights: Insight[] = [];
    for (const item of insightsData) {
      try {
        const insight: Insight = {
          type: this.parseInsightType(item.type || "opportunity"),
          title: item.title || "Insight",
          description: item.description || "",
          impact_amount: item.impact_amount ? parseFloat(item.impact_amount) : null,
          action_suggestion: item.action_suggestion || null,
          confidence: parseFloat(item.confidence) || 0.8,
          related_bills: item.related_bills || [],
        };
        insights.push(insight);
      } catch (error) {
        // Skip invalid insights
        continue;
      }
    }

    return insights;
  }

  /**
   * Parse LLM response into SpendingAnalysis.
   * Required by BaseAgent abstract method signature.
   * Note: This method is not used directly since run() is overridden,
   * but it must match the abstract signature.
   */
  protected async parseResponse(response: string): Promise<SpendingAnalysis> {
    // This method signature is required by BaseAgent but not used
    // since run() is completely overridden. Return empty analysis as fallback.
    return SpendingAnalysisSchema.parse({
      total_spending: 0,
      bill_count: 0,
      category_breakdown: [],
      insights: [],
      period_start: null,
      period_end: null,
    });
  }

  private parseInsightType(typeStr: string): InsightType {
    try {
      if (Object.values(InsightType).includes(typeStr as InsightType)) {
        return typeStr as InsightType;
      }
      return InsightType.OPPORTUNITY;
    } catch {
      return InsightType.OPPORTUNITY;
    }
  }

  private calculateCategoryBreakdown(bills: Bill[]): CategorySpending[] {
    const categoryTotals: Record<string, { total: number; count: number }> = {};

    for (const bill of bills) {
      const cat = bill.category;
      if (!categoryTotals[cat]) {
        categoryTotals[cat] = { total: 0, count: 0 };
      }
      categoryTotals[cat].total += bill.amount;
      categoryTotals[cat].count += 1;
    }

    const totalSpending = Object.values(categoryTotals).reduce(
      (sum, data) => sum + data.total,
      0
    );

    const breakdown: CategorySpending[] = Object.entries(categoryTotals)
      .sort((a, b) => b[1].total - a[1].total)
      .map(([category, data]) => ({
        category,
        total: data.total,
        percentage: totalSpending > 0 ? (data.total / totalSpending) * 100 : 0,
        count: data.count,
      }));

    return breakdown;
  }

  async run(inputData: Bill[]): Promise<SpendingAnalysis> {
    // Use parent's run method for Opik tracking, but handle empty case first
    if (inputData.length === 0) {
      const emptyResult = SpendingAnalysisSchema.parse({
        total_spending: 0,
        bill_count: 0,
        category_breakdown: [],
        insights: [],
        period_start: null,
        period_end: null,
      });
      
      // Still trace empty analysis
      const trace = startOpikTrace(this.name, { billCount: 0 });
      endOpikTrace(trace, emptyResult);
      
      return emptyResult;
    }

    // Call parent run method which includes Opik tracking
    // But we need to override the format/parse flow for our custom logic
    const trace = startOpikTrace(this.name, { billCount: inputData.length });
    
    try {
      logOpikEvent(trace, "analysis.start", {
        billCount: inputData.length,
      });

      // Calculate basic statistics
      const totalSpending = inputData.reduce((sum, bill) => sum + bill.amount, 0);
      const categoryBreakdown = this.calculateCategoryBreakdown(inputData);

      logOpikEvent(trace, "statistics.calculated", {
        totalSpending,
        categoryCount: categoryBreakdown.length,
      });

      // Get dates for period
      const dates = inputData
        .map((bill) => bill.bill_date)
        .filter((date) => date)
        .sort();
      const periodStart = dates.length > 0 ? dates[0] : null;
      const periodEnd = dates.length > 0 ? dates[dates.length - 1] : null;

      // Generate insights using LLM (this will be traced by parent callLLM)
      const formattedInput = this.formatInput(inputData);
      const rawResponse = await this.callLLM(formattedInput);
      const insights = await this.parseInsights(rawResponse);

      logOpikEvent(trace, "insights.generated", {
        insightCount: insights.length,
      });

      const result = SpendingAnalysisSchema.parse({
        total_spending: totalSpending,
        bill_count: inputData.length,
        category_breakdown: categoryBreakdown,
        insights,
        period_start: periodStart,
        period_end: periodEnd,
      });

      endOpikTrace(trace, result);
      return result;
    } catch (error) {
      endOpikTrace(
        trace,
        undefined,
        error instanceof Error ? error : new Error(String(error))
      );
      throw error;
    }
  }
}
