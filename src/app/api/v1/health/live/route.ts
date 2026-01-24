import { NextResponse } from "next/server";

/**
 * Liveness check endpoint.
 * Simple endpoint to verify the service is running.
 */
export async function GET() {
  return NextResponse.json({
    status: "alive",
    service: "pocket-cfo",
  });
}
