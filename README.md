# SBank

**Your medical knowledge. One bank.**

SBank is a UK medical student question bank and revision platform: your own
SBAs, your own notes, mapped against the GMC MLA content map and UK clinical
guidance, with weighted-random practice sessions and performance analytics.

SBank is an independent educational project. It is not affiliated with, or
endorsed by, the GMC, NICE, or any commercial question bank provider.

## Stack

- **Framework:** Next.js 16 (App Router, Turbopack, Server Actions)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **Database:** PostgreSQL via Prisma ORM 7 (`@prisma/adapter-pg`)
- **Auth:** Auth.js (NextAuth v5) with credentials (email/password) and JWT sessions
- **Charts:** Recharts
- **Theming:** next-themes (light/dark, system-aware)

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Set up a PostgreSQL database and copy `.env.example` to `.env`, filling in
   `DATABASE_URL` and `AUTH_SECRET`.

3. Run migrations and generate the Prisma client:

   ```bash
   npx prisma migrate dev
   ```

4. Seed demonstration data (5 specialties, 25 original demo SBAs, sample
   notes, GMC MLA content map entries, and NICE guideline references):

   ```bash
   npx prisma db seed
   ```

   This creates a demo account: `demo@sbank.app` / `sbankdemo123` (seeded
   with the `ADMIN` role so you can also explore `/admin`).

5. Start the dev server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Project structure

- `src/app/(auth)` — sign in / sign up
- `src/app/(app)` — the authenticated application (dashboard, question bank,
  practice, notes, topics, MLA map, guidelines, analytics, bookmarks,
  planner, settings, admin)
- `src/lib/practice-engine.ts` — weighted question randomisation (pure
  random / smart adaptive / exam-balanced strategies)
- `src/lib/stats.ts` — dashboard and analytics aggregations
- `src/lib/markdown.ts` — the dependency-free markdown renderer used by Notes
- `prisma/schema.prisma` — data model
- `prisma/seed.ts`, `prisma/seed-questions.ts` — demo content, clearly
  labelled `isDemo: true` in the database

## Content & safety notes

- All demo questions are original, written for this project — none are
  copied from PassMedicine, Quesmed, BMJ, or any other commercial bank.
- NICE guideline records store only short original summaries and metadata
  (title, reference code, status, last-checked date) — never full
  copyrighted guideline text.
- The GMC MLA content map is treated as a versioned, living external
  reference (see `MLADomain`/`MLAContent` in the schema), not hard-coded
  medical truth.
