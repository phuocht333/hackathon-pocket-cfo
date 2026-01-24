import { GoogleGenAI } from "@google/genai";
import { AdvisorAgent, AdvisorInput } from "../agents/advisor";
import { Bill } from "../schemas/bill";
import { ChatRequest, ChatResponse } from "../schemas/chat";
import { SpendingAnalysis } from "../schemas/insight";
import { getModelName } from "../core/dependencies";

/**
 * Chat Service: Handles conversational interactions.
 * Coordinates between Advisor agent and context providers.
 * Follows Single Responsibility Principle.
 */
export class ChatService {
  private advisor: AdvisorAgent;

  /**
   * Initialize the chat service.
   * 
   * @param client - GoogleGenAI client instance
   */
  constructor(client: GoogleGenAI) {
    const modelName = getModelName();
    this.advisor = new AdvisorAgent(client, modelName);
  }

  /**
   * Process a chat message and generate a response.
   * 
   * @param request - ChatRequest with user message and history
   * @param bills - Optional list of bills for context
   * @param analysis - Optional spending analysis for context
   * @param traceId - Optional trace ID for observability
   * @returns ChatResponse with assistant message and actions
   */
  async chat(
    request: ChatRequest,
    bills?: Bill[] | null,
    analysis?: SpendingAnalysis | null,
    traceId?: string | null
  ): Promise<ChatResponse> {
    // Build advisor input with all context
    const advisorInput: AdvisorInput = {
      userMessage: request.message,
      conversationHistory: request.conversation_history,
      bills: request.include_bills_context ? bills || undefined : undefined,
      analysis: request.include_bills_context ? analysis || undefined : undefined,
    };

    // Generate response
    const response = await this.advisor.run(advisorInput);

    // Add trace ID if provided
    if (traceId) {
      response.trace_id = traceId;
    }

    return response;
  }
}
