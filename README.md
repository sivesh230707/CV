# CVForge — AI résumé & portfolio studio

An AI-powered CV and portfolio platform built from the *AI CV Generator Master Blueprint v2*.

Write a résumé in a two-pane editor with a live typeset preview, strengthen it with AI (summaries, rewrites, grammar fixes, achievement bullets, keyword coverage, cover letters), export a recruiter-ready PDF with an embedded QR code, and publish an animated portfolio at `/p/[portfolioId]` that updates live with every edit.

## Stack

Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · shadcn/ui · Motion + GSAP · React Hook Form + Zod · Tiptap · next-themes · OpenRouter · Supabase · Auth0 · Upstash Redis · Resend · Vercel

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

To go live, copy `.env.example` to `.env.local` and fill in the keys. No code changes needed. Models are interchangeable via `OPENROUTER_MODEL`.

For Supabase, apply `supabase/migrations/0001_init.sql` (tables + deny-by-default RLS; the server uses the service-role key).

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
