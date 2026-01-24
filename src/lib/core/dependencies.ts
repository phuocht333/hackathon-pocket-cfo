import { GoogleGenAI } from "@google/genai";
import { getSettings } from "./config";

/**
 * Dependency injection utilities.
 * Provides shared resources following SOLID principles.
 */

let cachedGeminiClient: GoogleGenAI | null = null;

/**
 * Get or create Gemini client singleton.
 * Follows Singleton pattern for resource efficiency.
 */
export function getGeminiClient(): GoogleGenAI {
  if (cachedGeminiClient) {
    return cachedGeminiClient;
  }

  const settings = getSettings();
  cachedGeminiClient = new GoogleGenAI({
    apiKey: settings.geminiApiKey,
  });

  return cachedGeminiClient;
}

/**
 * Get the model name from settings.
 */
export function getModelName(): string {
  const settings = getSettings();
  return settings.geminiModel;
}
