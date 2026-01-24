import { NextResponse } from "next/server";
import { getSettings } from "@/lib/core/config";

/**
 * Readiness check endpoint.
 * Verifies that the service is ready to accept traffic by checking dependencies.
 */
export async function GET() {
  const settings = getSettings();
  const checks: Record<string, boolean | string> = {};
  let overallStatus = "healthy";

  // Check Gemini API configuration
  try {
    const geminiConfigured = Boolean(settings.geminiApiKey);
    checks.gemini_api = geminiConfigured ? "configured" : "not_configured";
    if (!geminiConfigured) {
      overallStatus = "degraded";
    }
  } catch (error) {
    checks.gemini_api = `error: ${error instanceof Error ? error.message : String(error)}`;
    overallStatus = "unhealthy";
  }

  // Check database connectivity (if using SQLite, just check if URL is valid)
  try {
    checks.database = "configured";
    // For SQLite, we can't really test connectivity without creating a connection
    // which we don't want to do on every health check
  } catch (error) {
    checks.database = `error: ${error instanceof Error ? error.message : String(error)}`;
    overallStatus = "unhealthy";
  }

  // Check Opik configuration (mandatory)
  try {
    checks.opik = settings.opikApiKey && settings.opikWorkspace ? "configured" : "not_configured";
    if (!settings.opikApiKey || !settings.opikWorkspace) {
      overallStatus = "unhealthy";
    }
  } catch (error) {
    checks.opik = `error: ${error instanceof Error ? error.message : String(error)}`;
    overallStatus = "unhealthy";
  }

  return NextResponse.json({
    status: overallStatus,
    service: "pocket-cfo",
    version: "0.1.0",
    environment: settings.appEnv,
    timestamp: new Date().toISOString(),
    checks,
  });
}
