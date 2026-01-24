/**
 * Opik Observability Integration
 * Provides tracing and monitoring for agent functions.
 * Gracefully degrades if Opik is not configured.
 */

import { getSettings } from "../core/config";

/**
 * Opik trace context for tracking agent executions.
 */
export interface OpikTrace {
  traceId: string | null;
  spanId: string | null;
  startTime: number;
  metadata?: Record<string, unknown>;
}

/**
 * Opik client interface (placeholder until SDK is installed).
 */
interface OpikClient {
  startTrace: (name: string, metadata?: Record<string, unknown>) => OpikTrace;
  endTrace: (trace: OpikTrace, output?: unknown, error?: Error) => void;
  logEvent: (trace: OpikTrace, event: string, data?: Record<string, unknown>) => void;
}

/**
 * Opik client wrapper (optional, loaded dynamically).
 */
let opikClient: OpikClient | null = null;
let opikInitialized = false;

/**
 * Initialize Opik client if API key is configured.
 * This is called lazily on first use.
 */
function initializeOpik(): boolean {
  if (opikInitialized) {
    return opikClient !== null;
  }

  opikInitialized = true;
  const settings = getSettings();

  // Only initialize if API key is provided
  if (!settings.opikApiKey) {
    return false;
  }

  try {
    // TODO: Install Opik SDK when available:
    // npm install @opik/sdk
    // Then replace this placeholder with:
    // const { Opik } = require('@opik/sdk');
    // opikClient = new Opik({
    //   apiKey: settings.opikApiKey,
    //   workspace: settings.opikWorkspace,
    //   project: settings.opikProjectName,
    // });
    
    // Placeholder implementation for development
    // This provides the same interface but logs to console
    // See src/lib/observability/README.md for installation instructions
    opikClient = {
      startTrace: (name: string, metadata?: Record<string, unknown>) => {
        const traceId = `trace_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        return {
          traceId,
          spanId: `span_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          startTime: Date.now(),
          metadata: metadata || {},
        };
      },
      endTrace: (trace: OpikTrace, output?: unknown, error?: Error) => {
        // In production, this would send trace data to Opik
        if (process.env.NODE_ENV === "development") {
          console.log(`[Opik] Trace ${trace.traceId} completed`, {
            duration: Date.now() - trace.startTime,
            output,
            error: error?.message,
          });
        }
      },
      logEvent: (trace: OpikTrace, event: string, data?: Record<string, unknown>) => {
        if (process.env.NODE_ENV === "development") {
          console.log(`[Opik] Event: ${event}`, { traceId: trace.traceId, ...data });
        }
      },
    };

    if (process.env.NODE_ENV === "development") {
      console.log("✅ Opik initialized for project:", settings.opikProjectName);
    }

    return true;
  } catch (error) {
    console.warn("⚠️ Opik initialization failed:", error);
    return false;
  }
}

/**
 * Start a new Opik trace for an agent execution.
 * 
 * @param agentName - Name of the agent
 * @param input - Input data (will be sanitized)
 * @returns Opik trace context or null if Opik is not configured
 */
export function startOpikTrace(
  agentName: string,
  input?: unknown
): OpikTrace | null {
  if (!initializeOpik() || !opikClient) {
    return null;
  }

  try {
    // Sanitize input for logging (remove sensitive data, limit size)
    const sanitizedInput = sanitizeForLogging(input);

    const trace = opikClient.startTrace(`agent.${agentName}`, {
      agent: agentName,
      input: sanitizedInput,
      timestamp: new Date().toISOString(),
    });

    return trace;
  } catch (error) {
    console.warn("Failed to start Opik trace:", error);
    return null;
  }
}

/**
 * End an Opik trace with output or error.
 * 
 * @param trace - Opik trace context
 * @param output - Output data (will be sanitized)
 * @param error - Error if execution failed
 */
export function endOpikTrace(
  trace: OpikTrace | null,
  output?: unknown,
  error?: Error
): void {
  if (!trace || !opikClient) {
    return;
  }

  try {
    const sanitizedOutput = sanitizeForLogging(output);
    opikClient.endTrace(trace, sanitizedOutput, error);
  } catch (err) {
    console.warn("Failed to end Opik trace:", err);
  }
}

/**
 * Log an event within an Opik trace.
 * 
 * @param trace - Opik trace context
 * @param event - Event name
 * @param data - Event data (will be sanitized)
 */
export function logOpikEvent(
  trace: OpikTrace | null,
  event: string,
  data?: Record<string, unknown>
): void {
  if (!trace || !opikClient) {
    return;
  }

  try {
    const sanitizedData = sanitizeForLogging(data) as Record<string, unknown> | undefined;
    opikClient.logEvent(trace, event, sanitizedData);
  } catch (err) {
    console.warn("Failed to log Opik event:", err);
  }
}

/**
 * Sanitize data for logging (remove sensitive info, limit size).
 */
function sanitizeForLogging(data: unknown): unknown {
  if (!data) {
    return data;
  }

  // Limit string length
  if (typeof data === "string") {
    return data.length > 1000 ? data.substring(0, 1000) + "..." : data;
  }

  // For objects, create a safe copy
  if (typeof data === "object" && data !== null) {
    const obj = data as Record<string, unknown>;
    const sanitized: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(obj)) {
      // Skip sensitive fields
      if (key.toLowerCase().includes("password") || 
          key.toLowerCase().includes("secret") ||
          key.toLowerCase().includes("token") ||
          key.toLowerCase().includes("key")) {
        sanitized[key] = "[REDACTED]";
        continue;
      }

      // Recursively sanitize nested objects
      if (typeof value === "object" && value !== null) {
        sanitized[key] = sanitizeForLogging(value);
      } else if (typeof value === "string" && value.length > 500) {
        sanitized[key] = value.substring(0, 500) + "...";
      } else {
        sanitized[key] = value;
      }
    }

    return sanitized;
  }

  return data;
}

/**
 * Get trace ID from Opik trace context.
 */
export function getTraceId(trace: OpikTrace | null): string | null {
  return trace?.traceId || null;
}
