import type { ClothingCategory } from "@/generated/prisma/client";

export type ClassificationResult = {
  category: ClothingCategory;
  subcategory: string;
  colors: string[];
  pattern: string;
  formality: "casual" | "smart-casual" | "formal" | "athletic";
  season: string[];
  tags: string[];
};

const CATALOG: Record<ClothingCategory, string[]> = {
  TOP: ["t-shirt", "button-down shirt", "blouse", "sweater", "tank top"],
  BOTTOM: ["jeans", "chinos", "shorts", "skirt", "trousers"],
  DRESS: ["sundress", "maxi dress", "cocktail dress", "shirt dress"],
  OUTERWEAR: ["denim jacket", "blazer", "trench coat", "puffer jacket"],
  FOOTWEAR: ["sneakers", "loafers", "boots", "sandals"],
  ACCESSORY: ["scarf", "belt", "tote bag", "sunglasses"],
};

const COLORS = [
  "black",
  "white",
  "navy",
  "beige",
  "olive",
  "burnt orange",
  "burgundy",
  "grey",
  "denim blue",
  "cream",
];

const PATTERNS = ["solid", "striped", "plaid", "floral", "polka dot"];
const FORMALITY: ClassificationResult["formality"][] = [
  "casual",
  "smart-casual",
  "formal",
  "athletic",
];
const SEASONS = ["spring", "summer", "fall", "winter"];

function seededIndex(seed: number, length: number) {
  return Math.abs(seed) % length;
}

/**
 * Hashes image bytes into a stable integer so the same upload always
 * produces the same "classification" instead of a new random result
 * every time.
 */
function hashBuffer(buffer: Buffer) {
  let hash = buffer.length;
  const step = Math.max(1, Math.floor(buffer.length / 64));
  for (let i = 0; i < buffer.length; i += step) {
    hash = (hash * 31 + buffer[i]) | 0;
  }
  return hash;
}

/**
 * Mock computer-vision classifier.
 *
 * This is a placeholder that deterministically derives a plausible-looking
 * classification from the image bytes so demos look stable. Swap the body
 * of this function out for a real model/API call (e.g. a hosted vision
 * model) — the signature is the integration seam for the rest of the app.
 */
export async function classifyImage(
  imageBuffer: Buffer
): Promise<ClassificationResult> {
  const hash = hashBuffer(imageBuffer);
  const categories = Object.keys(CATALOG) as ClothingCategory[];
  const category = categories[seededIndex(hash, categories.length)];
  const subcategories = CATALOG[category];

  return {
    category,
    subcategory: subcategories[seededIndex(hash >> 2, subcategories.length)],
    colors: [
      COLORS[seededIndex(hash >> 4, COLORS.length)],
      COLORS[seededIndex(hash >> 6, COLORS.length)],
    ].filter((color, index, all) => all.indexOf(color) === index),
    pattern: PATTERNS[seededIndex(hash >> 8, PATTERNS.length)],
    formality: FORMALITY[seededIndex(hash >> 10, FORMALITY.length)],
    season: SEASONS.filter((_, index) => (hash >> (12 + index)) % 3 !== 0),
    tags: [subcategories[seededIndex(hash >> 2, subcategories.length)]],
  };
}
