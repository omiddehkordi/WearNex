import type { ClothingCategory } from "@/generated/prisma/client";
import { WEARNEX_ML_URL } from "@/lib/wearnex-ml";

export type ClassificationResult = {
  category: ClothingCategory;
  subcategory: string;
  colors: string[];
  pattern: string;
  formality: "casual" | "smart-casual" | "formal" | "athletic" | "unknown";
  season: string[];
  tags: string[];
  // Style embedding from /analyze, stored so outfits can be built from the
  // user's own closet (see src/lib/recommendations.ts).
  embedding: number[];
};

// Mirrors wearnex-ml's CATEGORY_TO_SLOT (src/wearnex/config.py), collapsed
// onto WearNex's coarser ClothingCategory enum -- bag/hat/accessory all
// land in ACCESSORY since WearNex has no separate bag/headwear slots.
const CATEGORY_TO_WEARNEX: Record<string, ClothingCategory> = {
  top: "TOP",
  hoodie: "TOP",
  jacket: "OUTERWEAR",
  coat: "OUTERWEAR",
  dress: "DRESS",
  skirt: "BOTTOM",
  shorts: "BOTTOM",
  pants: "BOTTOM",
  jeans: "BOTTOM",
  shoes: "FOOTWEAR",
  bag: "ACCESSORY",
  hat: "ACCESSORY",
  accessory: "ACCESSORY",
};

// All four seasons, i.e. "no seasonal restriction" -- not a guess at the
// item's actual season. wearnex-ml doesn't classify season at all, and
// `shareSeason` in recommendations.ts excludes any pairing whose `season`
// arrays don't overlap, so an empty array would silently make every
// real-classified item unmatchable. This keeps season-based filtering a
// no-op instead, same as leaving it out would be if the check were written
// to treat missing data as "any season" instead of "no season".
const UNRESTRICTED_SEASONS = ["spring", "summer", "fall", "winter"];

type AnalyzeResponse = {
  classification: {
    category: string;
    category_confidence: number;
    top_categories: { label: string; confidence: number }[];
    color: string;
    color_confidence: number;
  };
  embedding: number[];
};

/**
 * Classifies an uploaded garment photo by calling wearnex-ml's real
 * `/analyze` endpoint (see src/wearnex/api/main.py).
 *
 * Only `category`/`subcategory` come from a trained signal today.
 * `colors` is left empty rather than populated from wearnex-ml's color
 * prediction -- that head is untrained (randomly initialized, no
 * color-labeled dataset exists yet), so its output is noise, not a
 * low-confidence guess. `pattern`/`formality`/`tags` have no classifier
 * in wearnex-ml at all yet. Revisit each of these once wearnex-ml
 * actually produces them.
 */
export async function classifyImage(file: File): Promise<ClassificationResult> {
  const form = new FormData();
  form.append("file", file, file.name);

  const response = await fetch(`${WEARNEX_ML_URL}/analyze`, {
    method: "POST",
    body: form,
  });

  if (!response.ok) {
    throw new Error(
      `wearnex-ml /analyze request failed (${response.status}): ${await response.text()}`
    );
  }

  const data: AnalyzeResponse = await response.json();
  const mlCategory = data.classification.category;

  return {
    category: CATEGORY_TO_WEARNEX[mlCategory] ?? "ACCESSORY",
    subcategory: mlCategory,
    colors: [],
    pattern: "unknown",
    formality: "unknown",
    season: UNRESTRICTED_SEASONS,
    tags: [mlCategory],
    embedding: data.embedding,
  };
}
