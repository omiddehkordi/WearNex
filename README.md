# WearNex

Next.js app where users upload photos of their clothes, get them auto-classified, and receive outfit recommendations built from their own wardrobe.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS v4
- Postgres + Prisma (driver adapter: `@prisma/adapter-pg`)
- NextAuth (Credentials provider, JWT sessions)
- Local disk image storage (`public/uploads/`) — swap for object storage in production
- Clothing classification via the [wearnex-ml](https://github.com/omiddehkordi/wearnex-ml) FastAPI service (`src/lib/classify.ts` calls its `/analyze` endpoint)
- Outfit recommendations (`src/lib/recommendations.ts`) are still a rule-based placeholder — not yet connected to wearnex-ml's `/recommend/*` and `/outfit/suggest`

## Setup

1. **Database.** Start a local Postgres:

   ```bash
   docker compose up -d
   ```

2. **Environment.** Create `.env` in the project root:

   ```bash
   DATABASE_URL="postgresql://wearnex:wearnex@localhost:5432/wearnex?schema=public"
   NEXTAUTH_SECRET="<generate with: openssl rand -base64 32>"
   NEXTAUTH_URL="http://localhost:3000"
   WEARNEX_ML_URL="http://localhost:8000"   # optional, this is the default
   ```

3. **Install & migrate:**

   ```bash
   npm install
   npx prisma migrate dev
   ```

4. **Start wearnex-ml** (required for uploads — classification fails without it). From the wearnex-ml repo:

   ```bash
   source .venv/bin/activate
   uvicorn wearnex.api.main:app --reload   # localhost:8000
   ```

5. **Run:**

   ```bash
   npm run dev
   ```

   Open http://localhost:3000, sign up, and upload a photo to your wardrobe.

## Classification

`classifyImage()` in `src/lib/classify.ts` is the only integration point for computer vision. It posts the image to wearnex-ml's `/analyze` and maps its 13 categories onto WearNex's 6 `ClothingCategory` values. Only `category`/`subcategory` come from a trained signal today. `colors` is left empty (wearnex-ml's color head is untrained), `pattern`/`formality` are `"unknown"`, and `season` is set to all four seasons, until wearnex-ml produces those attributes.

## Color palette

Custom brand colors (`burnt-peach`, `burnt-rose`, `yale-blue`, `soft-peach`, `lavender-grey`) are defined as Tailwind v4 theme tokens in `src/app/globals.css` under `@theme`, so they're usable as normal utilities (`bg-burnt-peach-500`, `text-yale-blue-700`, etc.).
