import { z } from "zod";

/**
 * Bill-related schemas and types.
 * Centralized schema definitions following DRY principle.
 */

export enum BillCategory {
  UTILITIES = "utilities",
  SUBSCRIPTION = "subscription",
  FOOD = "food",
  TRANSPORT = "transport",
  SHOPPING = "shopping",
  ENTERTAINMENT = "entertainment",
  HEALTH = "health",
  INSURANCE = "insurance",
  HOUSING = "housing",
  OTHER = "other",
}

/**
 * Structured data extracted from raw bill content.
 * Output of the Auditor agent.
 */
export const BillExtractionSchema = z.object({
  merchant: z.string().min(1),
  amount: z.number().nonnegative(),
  currency: z.string().default("USD"),
  bill_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  category: z.nativeEnum(BillCategory),
  description: z.string().nullable(),
  is_recurring: z.boolean().default(false),
  confidence: z.number().min(0).max(1).default(1.0),
});

export type BillExtraction = z.infer<typeof BillExtractionSchema>;

/**
 * Request schema for creating a bill from raw content.
 */
export const BillCreateSchema = z.object({
  raw_content: z.string().min(10),
  source: z.string().default("manual"),
});

export type BillCreate = z.infer<typeof BillCreateSchema>;

/**
 * Complete bill record with metadata.
 * Used for API responses.
 */
export const BillSchema = BillExtractionSchema.extend({
  id: z.string().uuid(),
  raw_content: z.string(),
  source: z.string().default("manual"),
  created_at: z.string(),
});

export type Bill = z.infer<typeof BillSchema>;
