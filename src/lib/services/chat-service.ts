import { GoogleGenAI } from "@google/genai";
import { AdvisorAgent, AdvisorInput } from "../agents/advisor";
import { Bill } from "../schemas/bill";
import { ChatRequest, ChatResponse } from "../schemas/chat";
import { SpendingAnalysis } from "../schemas/insight";
import { getModelName } from "../core/dependencies";
import {
  startOpikTrace,
  endOpikTrace,
  logOpikEvent,
  getTraceId,
} from "../observability/opik";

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
   * @param traceId - Optional trace ID for observability (deprecated, now auto-generated)
   * @returns ChatResponse with assistant message and actions
   */
  async chat(
    request: ChatRequest,
    bills?: Bill[] | null,
    analysis?: SpendingAnalysis | null,
    traceId?: string | null
  ): Promise<ChatResponse> {
    const trace = startOpikTrace("ChatService.chat", {
      messageLength: request.message.length,
      hasHistory: request.conversation_history.length > 0,
      includeBillsContext: request.include_bills_context,
      billsCount: bills?.length || 0,
      hasAnalysis: Boolean(analysis),
    });

    try {
      logOpikEvent(trace, "chat.start");

      // Build advisor input with all context
      const advisorInput: AdvisorInput = {
        userMessage: request.message,
        conversationHistory: request.conversation_history,
        bills: request.include_bills_context ? bills || undefined : undefined,
        analysis: request.include_bills_context ? analysis || undefined : undefined,
      };

      // Generate response (Advisor agent already traces internally)
      const advisorResponse = await this.advisor.run(advisorInput);

      // Trace ID is already set by AdvisorAgent, but use provided one if exists
      const finalTraceId = traceId || advisorResponse.trace_id || getTraceId(trace);
      const finalResponse: ChatResponse = {
        ...advisorResponse,
        trace_id: finalTraceId || advisorResponse.trace_id || getTraceId(trace),
      };

      logOpikEvent(trace, "chat.complete", {
        responseLength: finalResponse.message.length,
        actionsCount: finalResponse.suggested_actions.length,
      });

      endOpikTrace(trace, {
        messageLength: finalResponse.message.length,
        actionsCount: finalResponse.suggested_actions.length,
      });

      return finalResponse;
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
