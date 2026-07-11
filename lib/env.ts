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

export function appUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL ??
    (process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000")
  );
}
