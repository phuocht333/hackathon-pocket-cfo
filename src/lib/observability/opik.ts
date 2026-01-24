/**
 * Opik Observability Integration
 * Provides tracing and monitoring for agent functions.
 * Opik is MANDATORY - application will fail to start if not configured.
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
 * Opik client wrapper (mandatory, loaded dynamically).
 */
let opikClient: OpikClient | null = null;
let opikInitialized = false;

/**
 * Initialize Opik client.
 * Opik is MANDATORY - throws error if not configured.
 * This is called lazily on first use.
 */
function initializeOpik(): OpikClient {
  if (opikInitialized && opikClient) {
    return opikClient;
  }

  opikInitialized = true;
  const settings = getSettings();

  // Opik is mandatory - this should never happen if config is correct
  if (!settings.opikApiKey || !settings.opikWorkspace) {
    throw new Error(
      "Opik is mandatory but not configured. Please set OPIK_API_KEY and OPIK_WORKSPACE environment variables."
    );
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

    console.log("✅ Opik initialized for project:", settings.opikProjectName);

    return opikClient;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("❌ Opik initialization failed:", errorMessage);
    throw new Error(`Failed to initialize Opik: ${errorMessage}`);
  }
}

/**
 * Start a new Opik trace for an agent execution.
 * Opik is MANDATORY - throws error if not configured.
 * 
 * @param agentName - Name of the agent
 * @param input - Input data (will be sanitized)
 * @returns Opik trace context
 * @throws Error if Opik is not configured
 */
export function startOpikTrace(
  agentName: string,
  input?: unknown
): OpikTrace {
  const client = initializeOpik();

  try {
    // Sanitize input for logging (remove sensitive data, limit size)
    const sanitizedInput = sanitizeForLogging(input);

    const trace = client.startTrace(`agent.${agentName}`, {
      agent: agentName,
      input: sanitizedInput,
      timestamp: new Date().toISOString(),
    });

    return trace;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error(`Failed to start Opik trace for ${agentName}:`, errorMessage);
    throw new Error(`Opik trace failed: ${errorMessage}`);
  }
}

/**
 * End an Opik trace with output or error.
 * Opik is MANDATORY - throws error if not configured.
 * 
 * @param trace - Opik trace context
 * @param output - Output data (will be sanitized)
 * @param error - Error if execution failed
 * @throws Error if Opik is not configured
 */
export function endOpikTrace(
  trace: OpikTrace,
  output?: unknown,
  error?: Error
): void {
  if (!trace) {
    throw new Error("Opik trace is required but was null");
  }

  const client = initializeOpik();

  try {
    const sanitizedOutput = sanitizeForLogging(output);
    client.endTrace(trace, sanitizedOutput, error);
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    console.error("Failed to end Opik trace:", errorMessage);
    throw new Error(`Opik trace end failed: ${errorMessage}`);
  }
}

/**
 * Log an event within an Opik trace.
 * Opik is MANDATORY - throws error if not configured.
 * 
 * @param trace - Opik trace context
 * @param event - Event name
 * @param data - Event data (will be sanitized)
 * @throws Error if Opik is not configured
 */
export function logOpikEvent(
  trace: OpikTrace,
  event: string,
  data?: Record<string, unknown>
): void {
  if (!trace) {
    throw new Error("Opik trace is required but was null");
  }

  const client = initializeOpik();

  try {
    const sanitizedData = sanitizeForLogging(data) as Record<string, unknown> | undefined;
    client.logEvent(trace, event, sanitizedData);
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    console.error(`Failed to log Opik event ${event}:`, errorMessage);
    // Don't throw for event logging failures, just log the error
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
 * 
 * @param trace - Opik trace context
 * @returns Trace ID or throws error if trace is null
 */
export function getTraceId(trace: OpikTrace): string {
  if (!trace || !trace.traceId) {
    throw new Error("Opik trace ID is required but was null");
  }
  return trace.traceId;
}
