/**
 * Read and validate authentication environment variables.
 * These are loaded by Next.js from .env.local at runtime.
 * For scripts (seed.ts), pass them via the command line.
 */

/** The admin username from ADMIN_USERNAME env, or "admin" as default. */
export function getAdminUsername(): string {
  return process.env.ADMIN_USERNAME ?? "admin";
}

/**
 * The admin password from ADMIN_PASSWORD env.
 * Throws if not set — the admin panel cannot function without it.
 */
export function getAdminPassword(): string {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) {
    throw new Error(
      "ADMIN_PASSWORD environment variable is required. " +
        "Set it in .env.local for local dev or your deployment platform's env vars.",
    );
  }
  return pw;
}

/**
 * The JWT secret from JWT_SECRET env.
 * Throws if not set — sessions cannot be created or verified without it.
 */
export function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error(
      "JWT_SECRET environment variable is required. " +
        "Generate with: openssl rand -hex 32",
    );
  }
  return new TextEncoder().encode(secret);
}
