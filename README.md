# StyleGPT

Next.js app where users upload photos of their clothes, get them auto-classified, and receive outfit recommendations built from their own wardrobe.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS v4
- Postgres + Prisma (driver adapter: `@prisma/adapter-pg`)
- NextAuth (Credentials provider, JWT sessions)
- Local disk image storage (`public/uploads/`) — swap for object storage in production
- Mock clothing classifier (`src/lib/classify.ts`) — deterministic per-image placeholder, built to be swapped for a real vision model

## Setup

1. **Database.** Start a local Postgres:

   ```bash
   docker compose up -d
   ```

2. **Environment.** Create `.env` in the project root:

   ```bash
   DATABASE_URL="postgresql://stylegpt:stylegpt@localhost:5432/stylegpt?schema=public"
   NEXTAUTH_SECRET="<generate with: openssl rand -base64 32>"
   NEXTAUTH_URL="http://localhost:3000"
   ```

3. **Install & migrate:**

   ```bash
   npm install
   npx prisma migrate dev
   ```

4. **Run:**

   ```bash
   npm run dev
   ```

   Open http://localhost:3000, sign up, and upload a photo to your wardrobe.

## Swapping in a real classifier

`classifyImage()` in `src/lib/classify.ts` is the only integration point for computer vision. Replace its body with a call to a real model/API (returning the same `ClassificationResult` shape) and the rest of the app — upload flow, wardrobe, recommendations — needs no changes.

## Color palette

Custom brand colors (`burnt-peach`, `burnt-rose`, `yale-blue`, `soft-peach`, `lavender-grey`) are defined as Tailwind v4 theme tokens in `src/app/globals.css` under `@theme`, so they're usable as normal utilities (`bg-burnt-peach-500`, `text-yale-blue-700`, etc.).
