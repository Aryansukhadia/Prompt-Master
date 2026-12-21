# Prompt Master

Helps non-technical people and "vibe coders" write great AI prompts.

1. **Describe your idea** in plain words.
2. **Answer 3–5 quick multiple-choice questions** generated from your idea (goal, audience, format, tech stack…).
3. **Get a clear, token-efficient prompt** — plus 2–3 recommended AI tools (Claude, ChatGPT, Gemini, Llama, DeepSeek, Midjourney, Lovable, Cursor, Perplexity, and more) with why each fits.

Sign in with an email magic link to save your prompts.

## Tech stack

- **Next.js** (App Router, TypeScript, Tailwind CSS) — hosted free on **Vercel**
- **Groq** free tier running open-weight models (gpt-oss-120b by default, with automatic fallbacks) for question and prompt generation
- **Supabase** free tier for email sign-in and prompt history (Postgres + row-level security)

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in your keys
npm run dev
```

Open http://localhost:3000.

## Setup

### 1. Groq (required)
Create a free API key at https://console.groq.com/keys and set `GROQ_API_KEY`.

### 2. Supabase (optional — enables accounts & history)
1. Create a free project at https://supabase.com.
2. **SQL Editor** → paste and run [`supabase/schema.sql`](supabase/schema.sql).
3. **Project Settings → API**: copy the Project URL and the `anon` public key into `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. **Authentication → URL Configuration**: set **Site URL** to your Vercel URL, and add `http://localhost:3000` and your Vercel URL to **Redirect URLs**.

Without Supabase variables the app still works — the sign-in button is simply hidden.

> Supabase's built-in email sender is limited to a few emails per hour. For real traffic, add a free SMTP provider (e.g. Resend) under Authentication → Emails → SMTP.

### 3. Deploy to Vercel
1. Go to https://vercel.com/new and import this GitHub repo.
2. Add the environment variables from `.env.example`.
3. Deploy. Every push to `main` redeploys automatically.

## Project structure

```
src/app/page.tsx              Main 3-step flow (idea → questions → prompt)
src/app/history/page.tsx      Saved prompts
src/app/api/questions/        Generates the MCQ questions
src/app/api/prompt/           Writes the final prompt + model picks
src/lib/meta-prompts.ts       The instructions given to the LLM — tune quality here
src/lib/models.ts             Catalog of recommendable AI tools — keep it up to date
supabase/schema.sql           Database table + security policies
```
