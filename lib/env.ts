/**
 * Central service configuration. Every external service reads its
 * credentials from environment variables; when a credential is missing the
 * app degrades to a local mock so it stays runnable end-to-end.
 */

export const services = {
  get supabase() {
    return Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );
  },
  get auth0() {
    return Boolean(
      process.env.AUTH0_DOMAIN &&
        process.env.AUTH0_CLIENT_ID &&
        process.env.AUTH0_CLIENT_SECRET &&
        process.env.AUTH0_SECRET
    );
  },
  get openrouter() {
    return Boolean(process.env.OPENROUTER_API_KEY);
  },
  get gemini() {
    return Boolean(process.env.GEMINI_API_KEY);
  },
  get upstash() {
    return Boolean(
      process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    );
  },
  get resend() {
    return Boolean(process.env.RESEND_API_KEY);
  },
};

/**
 * The app's public base URL, used for portfolio links and the QR code baked
 * into every exported PDF. Resolution order (most stable first):
 *   1. NEXT_PUBLIC_APP_URL          — explicit override (set this to your domain)
 *   2. VERCEL_PROJECT_PRODUCTION_URL — Vercel's stable production domain
 *   3. VERCEL_URL                    — per-deployment URL (preview builds)
 *   4. localhost                     — local dev
 * A printed QR must keep working, so prefer the stable domain over per-deploy.
 */
export function appUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");

  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (prod) return `https://${prod}`;

  const deployment = process.env.VERCEL_URL;
  if (deployment) return `https://${deployment}`;

  return "http://localhost:3000";
}
