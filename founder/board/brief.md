# Board Brief: BrandRail

## Core Idea (`founder/idea.md`)
- **Business name:** BrandRail
- **What it is:** A web-based micro-SaaS workspace for defining Brand DNA, enforcing terminology and forbidden-word guardrails, auditing copy alignment, generating platform-specific content, and scheduling/editing copy in a Copy Calendar.
- **Target customer:** Marketing agencies, freelance copywriters/social media managers, and brand/UMKM teams creating content in Indonesian, English, or both languages.
- **Product & current pricing:**
  - **Guest trial (no sign-up):** Access to Overview, Brand DNA, and up to 2 Content Studio generations.
  - **Free (Google Sign-In):** 1 brand profile, 1 voice pillar, 3 preferred/avoided terminology pairs, 1 key message, 3 forbidden words, 5 Content Studio generations per month, plus unlimited Copy Checker and Copy Calendar.
  - **Pro Monthly (planned):** Rp 299,000/month (IDR) or $19/month (USD) for unlimited brands, pillars, glossary/forbidden rules, and Content Studio generations.
  - **Agency Lifetime (placeholder):** Listed in upgrade modal; price not yet set.
- **Delivery & tech stack:** Next.js web app live at `https://brandcontent-gray.vercel.app`, backed by Supabase Auth (Google OAuth + 24h/2h inactivity auto-logout), Supabase Postgres with Row Level Security, and Google Gemini API (`gemini-3.6-flash`). Full bilingual UI (`ID` | `EN`) and bilingual copy output (`Indonesian`, `English`, or `Both`).

## Current Feature Set (Already Built)
1. **Landing page & Login flow:** Public landing page with interactive Off-Brand vs. On-Brand guardrail preview, login screen offering Google Sign-In or Guest mode, live session validation.
2. **Overview dashboard:** Brand readiness summary, persona card, active guardrails summary, and recent drafts.
3. **Brand DNA:**
   - 5 brand personality archetypes (Sincerity, Excitement, Competence, Sophistication, Ruggedness) with lock/unlock toggle.
   - 4 NN/g Tone of Voice dimension sliders (Formal/Casual, Serious/Funny, Matter-of-fact/Enthusiastic, Respectful/Irreverent) with instant 0-API-cost live micro-copy preview.
   - AI-generated Voice Pillars (On-Brand "Do" vs. Off-Brand "Don't" examples).
   - User Persona builder (name, segment, age, location, goals, pain points, preferred channels, decision triggers).
4. **Glossary & Guardrails Vault:**
   - Preferred vs. Avoided terminology pairs + context note (supports per-language filtering).
   - Reusable Key Messages / selling points.
   - Forbidden List (banned phrases, exaggerated claims, competitor names).
5. **Copy Checker (Brand Alignment Audit):**
   - Paste any draft copy for debounced live client-side guardrail scanning (highlights avoided terms & forbidden words inline with 1-click Auto-fix or Ignore).
   - AI Brand DNA alignment score (0-100), tone feedback, and suggested on-brand rewrite.
6. **Content Studio:**
   - 4 formats: Video Script (optional duration + timecoded breakdown `00:00 - 00:05` + full-text view + editable timestamps/beats), Carousel (configurable up to 20 slides), Single Post, and Caption.
   - Injects Brand DNA, Persona, Glossary, Forbidden List, and selected Key Messages into Gemini prompt.
   - Automated post-generation Guardrail Scanner with inline violation highlights, Ignore, and 1-click Auto-fix.
   - Live generation progress indicator; automatically saves output as Draft to Copy Calendar.
7. **Copy Calendar & Full-Page Content Editor:**
   - Monthly calendar grid + list view; filter by status (`Draft`, `Scheduled`, `Published`) and channel.
   - Users can open Studio drafts or create manual content from scratch in a full-page editor with live guardrail scanning, editable video timestamps, carousel slides, and delete confirmation dialogs.

## Current Stage & Constraints
- **Stage:** Working live MVP deployed on Vercel with Google Sign-In and Supabase database sync ready. Zero paying customers yet; no public launch or user acquisition campaign has run yet.
- **Payment gateway:** Not yet connected (founder asked whether connecting a payment gateway now is wise).
- **Geography & language:** Founder is based in Indonesia (UTC+7); product defaults to natural modern Indonesian with full English support.
- **Resources:** Solo founder operating on free-tier infrastructure (Vercel, Supabase, Google AI Studio). No marketing budget, distribution channel, or customer validation data exists yet.
