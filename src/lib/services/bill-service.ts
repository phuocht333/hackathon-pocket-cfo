import { GoogleGenAI } from "@google/genai";
import { AuditorAgent } from "../agents/auditor";
import { AnalystAgent } from "../agents/analyst";
import { Bill, BillCreate, BillSchema } from "../schemas/bill";
import { SpendingAnalysis } from "../schemas/insight";
import { billStore } from "../stores/bill-store";
import { getModelName } from "../core/dependencies";

/**
 * Bill Service: Handles bill processing business logic.
 * Coordinates between agents and data storage.
 * Follows Single Responsibility Principle.
 */
export class BillService {
  private auditor: AuditorAgent;
  private analyst: AnalystAgent;

  /**
   * Initialize the bill service.
   * 
   * @param client - GoogleGenAI client instance
   */
  constructor(client: GoogleGenAI) {
    const modelName = getModelName();
    this.auditor = new AuditorAgent(client, modelName);
    this.analyst = new AnalystAgent(client, modelName);
  }

  /**
   * Process raw bill content and create a Bill record.
   * 
   * @param billCreate - BillCreate schema with raw content
   * @returns Processed Bill with extracted data
   */
  async processBill(billCreate: BillCreate): Promise<Bill> {
    // Extract structured data using Auditor agent
    const extraction = await this.auditor.run(billCreate.raw_content);

    // Create Bill record
    const billId = this.generateUUID();
    const bill: Bill = BillSchema.parse({
      id: billId,
      raw_content: billCreate.raw_content,
      source: billCreate.source,
      created_at: new Date().toISOString(),
      merchant: extraction.merchant,
      amount: extraction.amount,
      currency: extraction.currency,
      bill_date: extraction.bill_date,
      due_date: extraction.due_date,
      category: extraction.category,
      description: extraction.description,
      is_recurring: extraction.is_recurring,
      confidence: extraction.confidence,
    });

    // Store bill
    billStore.set(billId, bill);

    return bill;
  }

  /**
   * Get a bill by ID.
   */
  getBill(billId: string): Bill | undefined {
    return billStore.get(billId);
  }

  /**
   * Get all bills.
   */
  getAllBills(): Bill[] {
    return billStore.getAll();
  }

  /**
   * Delete a bill by ID.
   */
  deleteBill(billId: string): boolean {
    return billStore.delete(billId);
  }

  /**
   * Analyze all bills and generate insights.
   * 
   * @returns SpendingAnalysis with breakdown and insights
   */
  async analyzeSpending(): Promise<SpendingAnalysis> {
    const bills = this.getAllBills();
    return this.analyst.run(bills);
  }

  /**
   * Generate a UUID v4.
   * Uses crypto.randomUUID() if available, otherwise falls back to a simple implementation.
   */
  private generateUUID(): string {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    // Fallback for environments without crypto.randomUUID
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }
}
