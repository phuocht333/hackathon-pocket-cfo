import { GoogleGenAI } from "@google/genai";
import { BaseAgent } from "./base";
import { ADVISOR_SYSTEM_PROMPT } from "./prompts";
import { Bill } from "../schemas/bill";
import { ChatMessage, ChatResponse, ChatResponseSchema } from "../schemas/chat";
import { SpendingAnalysis } from "../schemas/insight";

/**
 * Input container for the Advisor agent.
 */
export interface AdvisorInput {
  userMessage: string;
  conversationHistory?: ChatMessage[];
  bills?: Bill[];
  analysis?: SpendingAnalysis;
}

/**
 * Advisor Agent: Provides conversational financial advice.
 * Single Responsibility: User interaction and advice generation only.
 */
export class AdvisorAgent extends BaseAgent<AdvisorInput, ChatResponse> {
  get name(): string {
    return "Advisor";
  }

  get systemPrompt(): string {
    return ADVISOR_SYSTEM_PROMPT;
  }

  protected formatInput(inputData: AdvisorInput): string {
    const contextParts: string[] = [];

    // Add spending summary if available
    if (inputData.analysis && inputData.analysis.bill_count > 0) {
      contextParts.push(`
SPENDING SUMMARY:
- Total Spending: $${inputData.analysis.total_spending.toFixed(2)}
- Bills Analyzed: ${inputData.analysis.bill_count}
- Period: ${inputData.analysis.period_start || "N/A"} to ${inputData.analysis.period_end || "N/A"}

CATEGORY BREAKDOWN:
${this.formatCategories(inputData.analysis)}

KEY INSIGHTS:
${this.formatInsights(inputData.analysis)}
`);
    }

    // Add recent bills context
    if (inputData.bills && inputData.bills.length > 0) {
      const recentBills = inputData.bills.slice(0, 10); // Limit context size
      const billsText = recentBills
        .map(
          (b) =>
            `- ${b.merchant}: $${b.amount.toFixed(2)} (${b.category}) on ${b.bill_date}`
        )
        .join("\n");
      contextParts.push(`
RECENT BILLS:
${billsText}
`);
    }

    // Build the full prompt
    const context =
      contextParts.length > 0
        ? contextParts.join("\n")
        : "No financial data available yet.";

    return `CONTEXT:
${context}

USER'S QUESTION:
${inputData.userMessage}

Provide helpful, actionable financial advice based on the context above.`;
  }

  private formatCategories(analysis: SpendingAnalysis): string {
    if (!analysis.category_breakdown || analysis.category_breakdown.length === 0) {
      return "No category data";
    }
    return analysis.category_breakdown
      .slice(0, 5) // Top 5 categories
      .map((cat) => `- ${cat.category}: $${cat.total.toFixed(2)} (${cat.percentage.toFixed(1)}%)`)
      .join("\n");
  }

  private formatInsights(analysis: SpendingAnalysis): string {
    if (!analysis.insights || analysis.insights.length === 0) {
      return "No insights generated yet";
    }
    return analysis.insights
      .slice(0, 3) // Top 3 insights
      .map(
        (i) =>
          `- [${i.type.toUpperCase()}] ${i.title}: ${i.description.substring(0, 100)}...`
      )
      .join("\n");
  }

  protected async parseResponse(response: string): Promise<ChatResponse> {
    // Extract suggested actions (look for bullet points)
    const actions: string[] = [];
    for (const line of response.split("\n")) {
      const trimmed = line.trim();
      if (trimmed.startsWith("- ") || trimmed.startsWith("• ")) {
        // Check if it looks like an action
        const actionKeywords = [
          "consider",
          "try",
          "check",
          "cancel",
          "switch",
          "negotiate",
          "reduce",
        ];
        if (actionKeywords.some((kw) => trimmed.toLowerCase().includes(kw))) {
          actions.push(trimmed.slice(2));
        }
      }
    }

    return ChatResponseSchema.parse({
      message: response,
      insights_used: [], // Will be populated by the service layer
      suggested_actions: actions.slice(0, 3), // Limit to top 3 actions
      trace_id: null,
    });
  }

  private async callLLMWithHistory(
    userMessage: string,
    history: ChatMessage[]
  ): Promise<string> {
    // Build conversation context
    let historyText = "";
    for (const msg of history.slice(-10)) {
      // Limit history to last 10 messages
      const role = msg.role === "user" ? "User" : "Assistant";
      historyText += `${role}: ${msg.content}\n\n`;
    }

    // Combine system prompt, history, and current message
    const fullPrompt = `${this.systemPrompt}

---

CONVERSATION HISTORY:
${historyText}

User: ${userMessage}

Please provide a helpful response as the financial advisor.`;

    const result = await this.client.models.generateContent({
      model: this.modelName,
      contents: fullPrompt,
      config: {
        temperature: 0.7,
      },
    });

    return result.text || "";
  }

  async run(inputData: AdvisorInput): Promise<ChatResponse> {
    // Format context into the user message
    const formattedInput = this.formatInput(inputData);

    // Call LLM with history
    const rawResponse = await this.callLLMWithHistory(
      formattedInput,
      inputData.conversationHistory || []
    );

    return this.parseResponse(rawResponse);
  }
}
