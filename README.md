# Prompt Master

**Turn a rough idea into a great AI prompt — in three steps.**

Prompt Master helps non-technical people and vibe coders get what they actually want from AI. Describe your idea in plain words, answer a few quick multiple-choice questions, and get a clear, structured prompt — plus the AI tool best suited to the job.

📄 **[Download the brochure (PDF)](docs/Prompt-Master-Brochure.pdf)**

---

## The problem

- Vague requests get generic, off-target answers from AI.
- People go back and forth many times — wasting time and tokens.
- Prompt-writing guides are written for experts and full of jargon.
- With dozens of AI tools available, it's hard to know which one to use.

## How it works

| Step | What happens |
|---|---|
| **1. Describe your idea** | Type what you want in your own words — any language, any level of detail. |
| **2. Answer 3–5 quick questions** | The app asks what an expert would ask (goal, audience, style, format, tech stack) as tap-to-select options. Skip any — it picks a sensible default. |
| **3. Copy your prompt** | Get a ready-to-paste prompt with clear requirements, constraints and output format, plus 2–3 recommended AI tools and tips. |

## Example

**What the user typed:**
> I want to build a website for my bakery where people can see the menu and order cakes

**Quick answers:** Basic site with contact form · Email order form · Rustic cozy · Local neighborhood

**What Prompt Master wrote:**

```text
Build a simple bakery website with a rustic cozy design, showing the menu and an email order form.

Context: The bakery serves a local neighborhood and wants a basic site with a contact form for email orders.

Requirements:
- Home page with [Your Bakery Name] and tagline.
- Menu page listing cakes (name, description, price).
- Order page with a form (name, email, phone, cake, message) sent to a configurable email.
- Footer with address, phone and social icons.
- Responsive, mobile-friendly.

Constraints:
- No backend; form uses mailto: or Formspree.
- Clean, commented code ready for Netlify or Vercel.

Output format:
- Folder tree, then full content of each file.
- README with deployment steps.
```

**Recommended tools:** v0 by Vercel · Bolt.new

## Features

- **Smart clarifying questions** — generated from each idea; never asks what you already said.
- **Structured, efficient prompts** — task, context, requirements, constraints and output format, with no filler.
- **AI tool recommendations** — chosen from a curated catalog of 35+ tools (Claude, ChatGPT, Gemini, Llama, DeepSeek, Qwen, Mistral, Perplexity, Cursor, Lovable, v0, Midjourney, Veo, ElevenLabs and more), each with a reason.
- **Adapts to the task** — detailed briefs for software, descriptive paragraphs for image and video tools.
- **Token estimate** — shows the approximate size of every prompt.
- **Saved history** — password-free email sign-in; prompts are saved privately per user.

## Who it's for

- **Vibe coders** building apps with Lovable, Bolt, v0 or Cursor
- **Small businesses** writing marketing copy, emails, social posts and logos
- **Students & teachers** creating study plans, explanations and lesson material
- **Creators** making images, video, voice-overs and music

## Tech stack — $0 running cost

| Part | Service | Why |
|---|---|---|
| Web app | **Next.js** (App Router, TypeScript, Tailwind CSS) | Fast, mobile-friendly |
| AI | **Groq** free tier — `openai/gpt-oss-120b`, falling back to `qwen/qwen3.8-27b` and `openai/gpt-oss-20b` | Free, fast open-weight models; keeps working if a model is retired |
| Accounts & history | **Supabase** free tier (Postgres + row-level security) | Email magic-link sign-in; each user sees only their own prompts |
| Hosting | **Vercel** Hobby plan | Auto-deploys on every push to `main` |

---

## Run it yourself

### 1. Install

```bash
git clone https://github.com/Aryansukhadia/Prompt-Master.git
cd Prompt-Master
npm install
cp .env.example .env.local
```

### 2. Groq API key (required)

1. Go to **https://console.groq.com/keys** — note: **Groq** with a "q", not Grok/xAI.
2. Click **Create API Key** and copy it (starts with `gsk_`).
3. In `.env.local`: `GROQ_API_KEY=gsk_...` (no quotes, no spaces).

### 3. Supabase (optional — enables sign-in & saved history)

1. Create a free project at https://supabase.com.
2. **SQL Editor → New query** → paste the contents of [`supabase/schema.sql`](supabase/schema.sql) → **Run**.
3. **Project Settings → API**: copy the **Project URL** and the **anon / publishable** key into `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Never use the `service_role` / secret key.
4. **Authentication → URL Configuration**: set **Site URL** to your live URL, and add both `http://localhost:3000` and your live URL under **Redirect URLs**.

Without the Supabase variables the app still works — the sign-in button is simply hidden.

> Supabase's built-in email sender only allows a few emails per hour. For real traffic, add a free SMTP provider (e.g. Resend) under **Authentication → Emails → SMTP Settings**.

### 4. Start

```bash
npm run dev
```

Open http://localhost:3000. (The first page load in dev mode takes a few seconds while Next.js compiles.)

### 5. Deploy to Vercel

1. Go to https://vercel.com/new and import this GitHub repo.
2. Add the same environment variables as in `.env.local`.
3. Click **Deploy**. Every push to `main` redeploys automatically.
4. Add the Vercel URL to Supabase's **Site URL** and **Redirect URLs** (step 3.4).

Changed an environment variable later? Redeploy (**Deployments → ⋯ → Redeploy**) so it takes effect.

## Troubleshooting

| Message | Cause | Fix |
|---|---|---|
| "The AI service key is invalid" | Wrong or mistyped `GROQ_API_KEY` | Use a `gsk_` key from console.groq.com (not an `xai-` key) |
| "No AI model is currently available" | Groq retired all models in the list | Update `FALLBACK_MODELS` in `src/lib/groq.ts` from https://console.groq.com/docs/models |
| "We're getting a lot of requests" | Groq free-tier rate limit | Wait a minute and retry |
| Sign-in link says it didn't work | Link expired or already used | Request a new link |
| Sign-in link opens localhost on the live site | Supabase Site URL not updated | Set Site URL / Redirect URLs to your Vercel URL |

## Project structure

```
src/app/page.tsx              Main 3-step flow (idea → questions → prompt)
src/app/history/page.tsx      Saved prompts
src/app/api/questions/        Generates the multiple-choice questions
src/app/api/prompt/           Writes the final prompt + tool picks
src/lib/meta-prompts.ts       Instructions given to the LLM — tune output quality here
src/lib/models.ts             Catalog of recommendable AI tools — review every few months
src/lib/groq.ts               Groq client with model fallbacks
supabase/schema.sql           Database table + security policies
docs/brochure.html            Brochure source (edit, then re-export to PDF)
```

To regenerate the brochure PDF after editing `docs/brochure.html`, open it in Edge or Chrome → **Print** → **Save as PDF** (A4, margins: none, background graphics: on).

## Roadmap

- "Improve my prompt" mode for existing prompts
- One-click "Open in ChatGPT / Claude / Gemini"
- Shareable prompt links and public templates
- Multi-language interface
- Team workspaces for businesses
