import { z } from "zod";

/**
 * Chat-related schemas and types.
 */

export enum MessageRole {
  USER = "user",
  ASSISTANT = "assistant",
  SYSTEM = "system",
}

/**
 * A single chat message.
 */
export const ChatMessageSchema = z.object({
  role: z.nativeEnum(MessageRole),
  content: z.string().min(1),
});

export type ChatMessage = z.infer<typeof ChatMessageSchema>;

/**
 * Request schema for chat endpoint.
 */
export const ChatRequestSchema = z.object({
  message: z.string().min(1),
  conversation_history: z.array(ChatMessageSchema).default([]),
  include_bills_context: z.boolean().default(true),
});

export type ChatRequest = z.infer<typeof ChatRequestSchema>;

/**
 * Response schema for chat endpoint.
 */
export const ChatResponseSchema = z.object({
  message: z.string(),
  insights_used: z.array(z.string()).default([]),
  suggested_actions: z.array(z.string()).default([]),
  trace_id: z.string().nullable().default(null),
});

export type ChatResponse = z.infer<typeof ChatResponseSchema>;
