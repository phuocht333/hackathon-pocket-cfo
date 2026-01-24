import { GoogleGenAI } from "@google/genai";
import { BaseAgent } from "./base";
import { AUDITOR_SYSTEM_PROMPT } from "./prompts";
import { BillCategory, BillExtraction, BillExtractionSchema } from "../schemas/bill";

/**
 * Auditor Agent: Extracts structured data from raw bill content.
 * Single Responsibility: Bill parsing and data extraction only.
 */
export class AuditorAgent extends BaseAgent<string, BillExtraction> {
  get name(): string {
    return "Auditor";
  }

  get systemPrompt(): string {
    return AUDITOR_SYSTEM_PROMPT;
  }

  protected formatInput(inputData: string): string {
    return `Please extract structured data from the following bill/receipt:

---
${inputData}
---

Respond with a JSON object containing: merchant, amount, currency, bill_date, due_date, category, description, is_recurring, confidence`;
  }

  protected async parseResponse(response: string): Promise<BillExtraction> {
    // Clean response (remove markdown code blocks if present)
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

    // Convert to BillExtraction with validation
    const extraction = {
      merchant: data.merchant || "Unknown",
      amount: parseFloat(data.amount) || 0,
      currency: data.currency || "USD",
      bill_date: this.parseDate(data.bill_date),
      due_date: data.due_date ? this.parseDate(data.due_date) : null,
      category: this.parseCategory(data.category || "other"),
      description: data.description || null,
      is_recurring: data.is_recurring || false,
      confidence: parseFloat(data.confidence) || 0.8,
    };

    // Validate with Zod schema
    return BillExtractionSchema.parse(extraction);
  }

  private parseDate(dateStr: string | null | undefined): string {
    if (!dateStr) {
      return new Date().toISOString().split("T")[0];
    }
    try {
      // Try to parse and format as YYYY-MM-DD
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) {
        return new Date().toISOString().split("T")[0];
      }
      return date.toISOString().split("T")[0];
    } catch {
      return new Date().toISOString().split("T")[0];
    }
  }

  private parseCategory(categoryStr: string): BillCategory {
    try {
      const normalized = categoryStr.toLowerCase();
      if (Object.values(BillCategory).includes(normalized as BillCategory)) {
        return normalized as BillCategory;
      }
      return BillCategory.OTHER;
    } catch {
      return BillCategory.OTHER;
    }
  }
}
