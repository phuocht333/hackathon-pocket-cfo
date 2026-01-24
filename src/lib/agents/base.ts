import { GoogleGenAI } from "@google/genai";
import {
  startOpikTrace,
  endOpikTrace,
  logOpikEvent,
  type OpikTrace,
} from "../observability/opik";

/**
 * Base Agent class following Interface Segregation and Dependency Inversion principles.
 * All agents inherit from this base class for consistent behavior.
 * Follows SOLID principles:
 * - Single Responsibility: Each agent does one thing
 * - Open/Closed: Extend without modifying base
 * - Dependency Inversion: Depends on Gemini abstraction
 */

export abstract class BaseAgent<InputT, OutputT> {
  protected client: GoogleGenAI;
  protected modelName: string;
  protected temperature: number;

  /**
   * Initialize the agent.
   * 
   * @param client - GoogleGenAI client instance (injected dependency)
   * @param modelName - Model name to use
   * @param temperature - Sampling temperature (lower = more deterministic)
   */
  constructor(client: GoogleGenAI, modelName: string, temperature: number = 0.1) {
    this.client = client;
    this.modelName = modelName;
    this.temperature = temperature;
  }

  /**
   * Agent name for tracing and logging.
   */
  abstract get name(): string;

  /**
   * System prompt defining agent behavior.
   */
  abstract get systemPrompt(): string;

  /**
   * Parse LLM response into structured output.
   * 
   * @param response - Raw LLM response text
   * @returns Parsed and validated output
   */
  protected abstract parseResponse(response: string): Promise<OutputT>;

  /**
   * Format input data for the LLM prompt.
   * 
   * @param inputData - Raw input data
   * @returns Formatted string for the user message
   */
  protected abstract formatInput(inputData: InputT): string;

  /**
   * Make a call to the Gemini LLM.
   * 
   * @param userMessage - The user message to send
   * @returns The model's response content
   */
  protected async callLLM(userMessage: string): Promise<string> {
    // Combine system prompt with user message for Gemini
    const fullPrompt = `${this.systemPrompt}\n\n---\n\n${userMessage}`;

    const result = await this.client.models.generateContent({
      model: this.modelName,
      contents: fullPrompt,
      config: {
        temperature: this.temperature,
      },
    });

    return result.text || "";
  }

  /**
   * Execute the agent's main task.
   * This method is automatically traced with Opik if configured.
   * 
   * @param inputData - Input data for the agent
   * @returns Structured output from the agent
   */
  async run(inputData: InputT): Promise<OutputT> {
    // Start Opik trace
    const trace = startOpikTrace(this.name, inputData);

    try {
      logOpikEvent(trace, "agent.start", {
        agent: this.name,
        model: this.modelName,
        temperature: this.temperature,
      });

      // Format input
      const formattedInput = this.formatInput(inputData);
      logOpikEvent(trace, "input.formatted", {
        inputLength: formattedInput.length,
      });

      // Call LLM
      const rawResponse = await this.callLLM(formattedInput);
      logOpikEvent(trace, "llm.response.received", {
        responseLength: rawResponse.length,
      });

      // Parse response
      const parsedOutput = await this.parseResponse(rawResponse);
      logOpikEvent(trace, "output.parsed", {
        outputType: typeof parsedOutput,
      });

      // End trace successfully
      endOpikTrace(trace, parsedOutput);

      return parsedOutput;
    } catch (error) {
      // End trace with error
      endOpikTrace(
        trace,
        undefined,
        error instanceof Error ? error : new Error(String(error))
      );
      throw error;
    }
  }

  toString(): string {
    return `${this.constructor.name}(model=${this.modelName})`;
  }
}
