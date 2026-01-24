/**
 * API client for Pocket CFO backend.
 * Centralizes all API calls for consistency and reuse.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "/api/v1";

export interface Bill {
  id: string;
  merchant: string;
  amount: number;
  currency: string;
  bill_date: string;
  due_date: string | null;
  category: string;
  description: string | null;
  is_recurring: boolean;
  confidence: number;
  raw_content: string;
  source: string;
  created_at: string;
}

export interface Insight {
  type: "trend" | "anomaly" | "waste" | "opportunity" | "warning";
  title: string;
  description: string;
  impact_amount: number | null;
  action_suggestion: string | null;
  confidence: number;
  related_bills: string[];
}

export interface CategorySpending {
  category: string;
  total: number;
  percentage: number;
  count: number;
}

export interface SpendingAnalysis {
  total_spending: number;
  bill_count: number;
  category_breakdown: CategorySpending[];
  insights: Insight[];
  period_start: string | null;
  period_end: string | null;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatResponse {
  message: string;
  insights_used: string[];
  suggested_actions: string[];
  trace_id: string | null;
}

/**
 * Process a raw bill and extract structured data.
 */
export async function createBill(rawContent: string): Promise<Bill> {
  const response = await fetch(`${API_BASE}/bills`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ raw_content: rawContent, source: "manual" }),
  });

  if (!response.ok) {
    throw new Error(`Failed to create bill: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Get all processed bills.
 */
export async function getBills(): Promise<Bill[]> {
  const response = await fetch(`${API_BASE}/bills`);

  if (!response.ok) {
    throw new Error(`Failed to fetch bills: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Delete a bill by ID.
 */
export async function deleteBill(billId: string): Promise<void> {
  const response = await fetch(`${API_BASE}/bills/${billId}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error(`Failed to delete bill: ${response.statusText}`);
  }
}

/**
 * Get spending analysis with insights.
 */
export async function getAnalysis(): Promise<SpendingAnalysis> {
  const response = await fetch(`${API_BASE}/analysis`);

  if (!response.ok) {
    throw new Error(`Failed to fetch analysis: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Send a chat message and get a response.
 */
export async function sendChatMessage(
  message: string,
  history: ChatMessage[] = []
): Promise<ChatResponse> {
  const response = await fetch(`${API_BASE}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      conversation_history: history,
      include_bills_context: true,
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to send message: ${response.statusText}`);
  }

  return response.json();
}
