import type { ClothingItem } from "@/generated/prisma/client";

export type Outfit = {
  id: string;
  items: ClothingItem[];
  reason: string;
};

function shareSeason(a: ClothingItem, b: ClothingItem) {
  return a.season.some((season: string) => b.season.includes(season));
}

/**
 * Rule-based outfit builder: pairs a base (a dress, or a top+bottom) with
 * compatible outerwear/footwear/accessories from the same wardrobe based on
 * formality and season overlap. Intentionally simple — swap in a smarter
 * model once real classification data is available.
 */
export function buildRecommendations(
  items: ClothingItem[],
  limit = 6
): Outfit[] {
  const tops = items.filter((item) => item.category === "TOP");
  const bottoms = items.filter((item) => item.category === "BOTTOM");
  const dresses = items.filter((item) => item.category === "DRESS");
  const outerwear = items.filter((item) => item.category === "OUTERWEAR");
  const footwear = items.filter((item) => item.category === "FOOTWEAR");
  const accessories = items.filter((item) => item.category === "ACCESSORY");

  const bases: { base: ClothingItem[]; formality: string }[] = [
    ...dresses.map((dress) => ({ base: [dress], formality: dress.formality })),
    ...tops.flatMap((top) =>
      bottoms
        .filter((bottom) => bottom.formality === top.formality && shareSeason(top, bottom))
        .map((bottom) => ({ base: [top, bottom], formality: top.formality }))
    ),
  ];

  const outfits: Outfit[] = bases.map(({ base, formality }) => {
    const outfitItems = [...base];

    const matchingOuter = outerwear.find(
      (item) => item.formality === formality && shareSeason(item, base[0])
    );
    if (matchingOuter) outfitItems.push(matchingOuter);

    const matchingShoes = footwear.find(
      (item) => item.formality === formality
    );
    if (matchingShoes) outfitItems.push(matchingShoes);

    const matchingAccessory = accessories.find(
      (item) => item.formality === formality
    );
    if (matchingAccessory) outfitItems.push(matchingAccessory);

    return {
      id: outfitItems.map((item) => item.id).join("-"),
      items: outfitItems,
      reason:
        base.length === 1
          ? `A ${formality} outfit built around your ${base[0].subcategory}.`
          : `A ${formality} pairing of your ${base[0].subcategory} and ${base[1].subcategory}.`,
    };
  });

  return outfits.slice(0, limit);
}
