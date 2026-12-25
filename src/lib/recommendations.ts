import type { ClothingItem } from "@/generated/prisma/client";
import { WEARNEX_ML_URL } from "@/lib/wearnex-ml";

export type Outfit = {
  id: string;
  items: ClothingItem[];
  reason: string;
  score: number;
};

export type OutfitRecommendations = {
  outfits: Outfit[];
  // Items with no stored embedding (uploaded before embeddings were saved)
  // can't be scored, so they're left out. Surfaced so the UI can say so.
  skippedItemCount: number;
};

// Response shape of wearnex-ml's POST /outfit/suggest/closet.
type ClosetOutfitResponse = {
  outfits: { slots: Record<string, string>; score: number }[];
};

// Display order for an outfit's pieces: body first, then the extras.
const SLOT_ORDER = ["dress", "top", "bottom", "outerwear", "footwear", "bag", "headwear", "accessory"];

function describe(slots: Record<string, ClothingItem>): string {
  if (slots.dress) return `Built around your ${slots.dress.subcategory}.`;
  return `Your ${slots.top.subcategory} paired with your ${slots.bottom.subcategory}.`;
}

/**
 * Builds outfit recommendations from the user's own wardrobe by sending
 * each item's stored embedding to wearnex-ml's stateless
 * /outfit/suggest/closet endpoint. wearnex-ml scores combinations (style
 * similarity between pieces, plus color/occasion/season once those
 * attributes exist) and returns outfits as slot -> item id; this maps the
 * ids back to the full ClothingItem rows.
 *
 * Shared by the recommendations page (server component) and
 * GET /api/recommendations, so both go through one code path.
 */
export async function getOutfitRecommendations(
  items: ClothingItem[],
  limit = 6
): Promise<OutfitRecommendations> {
  const scorable = items.filter((item) => item.embedding?.length > 0);
  const skippedItemCount = items.length - scorable.length;

  if (scorable.length === 0) {
    return { outfits: [], skippedItemCount };
  }

  const response = await fetch(`${WEARNEX_ML_URL}/outfit/suggest/closet`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      num_outfits: limit,
      items: scorable.map((item) => ({
        item_id: item.id,
        // subcategory holds wearnex-ml's own category ("top", "jeans", ...),
        // which is what its slot mapping understands -- not our coarse enum.
        category: item.subcategory,
        embedding: item.embedding,
      })),
    }),
    // Recommendations depend on the live wardrobe; never serve a cached copy.
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `wearnex-ml /outfit/suggest/closet failed (${response.status}): ${await response.text()}`
    );
  }

  const data: ClosetOutfitResponse = await response.json();
  const byId = new Map(scorable.map((item) => [item.id, item]));

  const outfits = data.outfits.flatMap((outfit) => {
    const slots: Record<string, ClothingItem> = {};
    for (const [slot, itemId] of Object.entries(outfit.slots)) {
      const item = byId.get(itemId);
      if (item) slots[slot] = item;
    }
    const isComplete = slots.dress || (slots.top && slots.bottom);
    if (!isComplete) return [];

    const ordered = SLOT_ORDER.filter((slot) => slots[slot]).map((slot) => slots[slot]);
    return [
      {
        id: ordered.map((item) => item.id).join("-"),
        items: ordered,
        reason: describe(slots),
        score: outfit.score,
      },
    ];
  });

  return { outfits, skippedItemCount };
}
