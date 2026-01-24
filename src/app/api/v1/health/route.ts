import { NextResponse } from "next/server";
import { getSettings } from "@/lib/core/config";

/**
 * Health check endpoints.
 * Following RESTful conventions and separation of concerns.
 */

/**
 * Basic health check endpoint.
 * Returns service status and basic information.
 */
export async function GET() {
  const settings = getSettings();

  return NextResponse.json({
    status: "healthy",
    service: "pocket-cfo",
    version: "0.1.0",
    environment: settings.appEnv,
    timestamp: new Date().toISOString(),
  });
}
