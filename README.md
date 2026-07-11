# Get hired — AI résumé & portfolio studio

An AI-powered CV and portfolio platform built from the *AI CV Generator Master Blueprint v2*.

Write a résumé in a two-pane editor with a live typeset preview, strengthen it with AI (summaries, rewrites, grammar fixes, achievement bullets, keyword coverage, cover letters), export a recruiter-ready PDF with an embedded QR code, and publish an animated portfolio at `/p/[portfolioId]` that updates live with every edit.

## Stack

Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · shadcn/ui · Motion + GSAP · React Hook Form + Zod · Tiptap · next-themes · OpenRouter / Gemini · Supabase · Auth0 · Upstash Redis · Resend · Vercel

## Run it

```bash
npm install
npm run dev
```

**No credentials required to start.** Every external service reads from environment variables and degrades to a local mock when unset:

| Service | Without credentials |
| --- | --- |
| OpenRouter (AI) | Deterministic mock responses — every AI feature stays demoable |
| Supabase (data) | In-memory store, seeded with a demo résumé (resets on restart) |
| Auth0 (auth) | Local dev session, auto signed in |
| Upstash (rate limit) | In-memory sliding window |

To go live, copy `.env.example` to `.env.local` and fill in the keys. No code changes needed. The AI provider is chosen automatically: OpenRouter if `OPENROUTER_API_KEY` is set (model interchangeable via `OPENROUTER_MODEL`), otherwise a direct Gemini call if `GEMINI_API_KEY` is set, otherwise mock responses.

For Supabase, apply `supabase/migrations/0001_init.sql` (tables + deny-by-default RLS; the server uses the service-role key).

## Deploy to Vercel

1. **Import the repo** into Vercel (framework preset: Next.js — no build config needed).
2. **Add environment variables** (Project → Settings → Environment Variables). At minimum, set the ones for the services you're using — anything left unset falls back to its mock, so the app still deploys and runs.

   | Variable | Notes |
   | --- | --- |
   | `NEXT_PUBLIC_APP_URL` | Your production URL, e.g. `https://get-hired.vercel.app`. Used for portfolio links + the QR baked into every PDF. If unset, Vercel's production domain is used automatically. |
   | `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | From Supabase → Project Settings → API. |
   | `SUPABASE_SERVICE_ROLE_KEY` | The `service_role` secret. Server-only — never exposed to the client. |
   | `OPENROUTER_API_KEY` *or* `GEMINI_API_KEY` | Either enables real AI. `OPENROUTER_MODEL` / `GEMINI_MODEL` pick the model. |
   | `AUTH0_DOMAIN`, `AUTH0_CLIENT_ID`, `AUTH0_CLIENT_SECRET`, `AUTH0_SECRET` | From your Auth0 app. `AUTH0_SECRET` is any 32-byte random hex (`openssl rand -hex 32`). |
   | `APP_BASE_URL` | **Must equal your production URL** (Auth0 builds its callback from this). |
   | `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Optional — real rate limiting. |

3. **Apply the Supabase migration** once: Supabase dashboard → SQL Editor → paste `supabase/migrations/0001_init.sql` → Run.
4. **Register the production callback in Auth0** (Applications → your app → Settings):
   - Allowed Callback URLs: `https://YOUR-DOMAIN/auth/callback`
   - Allowed Logout URLs: `https://YOUR-DOMAIN`
   - Allowed Web Origins: `https://YOUR-DOMAIN`

   (Keep the `http://localhost:3000/...` entries too if you still develop locally.)
5. **Deploy.** Secrets live only in Vercel's env store — `.env.local` is gitignored and never leaves your machine.

> Without Auth0 env vars the app runs on an auto-signed-in dev session — fine for a public demo, but add Auth0 before real multi-user use so each account's data is isolated.

## Structure

```
app/            routes: /, /dashboard, /editor/[id], /p/[portfolioId], /api
actions/        server actions (resume CRUD, AI tasks)
components/     ui (shadcn), editor, portfolio, dashboard, pdf, landing, layout
lib/            env detection, db (Supabase ⇄ in-memory), auth, ai, ratelimit
prompts/        AI prompt builders
types/          Zod schemas + types for résumé data
utils/          sanitization (DOMPurify allowlist), date formatting
supabase/       SQL migrations
```

## Design

The identity borrows from print production: ink navy on cool paper, **non-photo blue** (the pencil that never shows in print) for guides and AI presence, proof-pencil red for destructive actions. Type: Libre Caslon Display + IBM Plex Sans/Mono. The editor's live preview sits on a drafting desk with baseline and margin guides that never appear in the exported PDF.
