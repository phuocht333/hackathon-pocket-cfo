import { NextRequest, NextResponse } from "next/server";
import { getGeminiClient } from "@/lib/core/dependencies";
import { BillService } from "@/lib/services/bill-service";
import { ChatService } from "@/lib/services/chat-service";
import { ChatRequestSchema } from "@/lib/schemas/chat";

/**
 * Chat endpoints.
 * Handles conversational interactions with the financial advisor.
 */

function getBillService(): BillService {
  const model = getGeminiClient();
  return new BillService(model);
}

function getChatService(): ChatService {
  const model = getGeminiClient();
  return new ChatService(model);
}

/**
 * Send a message to the financial advisor.
 * The Advisor agent will respond with personalized financial advice
 * based on your bill history and spending patterns.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const chatRequest = ChatRequestSchema.parse(body);

    const billServiceInstance = getBillService();
    const chatServiceInstance = getChatService();

    // Get context
    const bills = chatRequest.include_bills_context
      ? billServiceInstance.getAllBills()
      : null;
    const analysis =
      chatRequest.include_bills_context && bills && bills.length > 0
        ? await billServiceInstance.analyzeSpending()
        : null;

    const response = await chatServiceInstance.chat(
      chatRequest,
      bills || undefined,
      analysis || undefined
    );

    return NextResponse.json(response);
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to process chat message" },
      { status: 500 }
    );
  }
}
