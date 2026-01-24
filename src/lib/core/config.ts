/**
 * Application configuration.
 * Single source of truth for all environment variables.
 */

/**
 * Application settings loaded from environment variables.
 */
export interface Settings {
  geminiApiKey: string;
  geminiModel: string;
  opikApiKey: string;
  opikWorkspace: string;
  opikProjectName: string;
  appEnv: string;
  debug: boolean;
  databaseUrl: string;
  frontendUrl: string;
}

/**
 * Get application settings from environment variables.
 * Uses caching to avoid re-reading env vars on every call.
 */
let cachedSettings: Settings | null = null;

export function getSettings(): Settings {
  if (cachedSettings) {
    return cachedSettings;
  }

  const opikApiKey = process.env.OPIK_API_KEY;
  const opikWorkspace = process.env.OPIK_WORKSPACE;

  // Opik is mandatory - throw error if not configured
  if (!opikApiKey || !opikWorkspace) {
    throw new Error(
      "Opik configuration is required. Please set OPIK_API_KEY and OPIK_WORKSPACE environment variables."
    );
  }

  cachedSettings = {
    geminiApiKey: process.env.GEMINI_API_KEY || "",
    geminiModel: process.env.GEMINI_MODEL || "gemini-2.0-flash",
    opikApiKey: opikApiKey,
    opikWorkspace: opikWorkspace,
    opikProjectName: process.env.OPIK_PROJECT_NAME || "pocket-cfo",
    appEnv: process.env.APP_ENV || process.env.NODE_ENV || "development",
    debug: process.env.DEBUG === "true" || process.env.NODE_ENV === "development",
    databaseUrl: process.env.DATABASE_URL || "sqlite+aiosqlite:///./pocket_cfo.db",
    frontendUrl: process.env.FRONTEND_URL || "http://localhost:3000",
  };

  return cachedSettings;
}

/**
 * Check if running in development mode.
 */
export function isDevelopment(): boolean {
  return getSettings().appEnv === "development";
}
