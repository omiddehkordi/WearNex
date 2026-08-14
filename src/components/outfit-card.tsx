import Image from "next/image";
import type { Outfit } from "@/lib/recommendations";

export function OutfitCard({ outfit }: { outfit: Outfit }) {
  return (
    <div className="rounded-lg border border-lavender-grey-200 bg-white p-4">
      <div className="grid grid-cols-3 gap-2">
        {outfit.items.map((item) => (
          <div
            key={item.id}
            className="relative aspect-square overflow-hidden rounded-md bg-lavender-grey-100"
          >
            <Image
              src={item.imageUrl}
              alt={item.subcategory}
              fill
              sizes="150px"
              className="object-cover"
            />
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm text-lavender-grey-600">{outfit.reason}</p>
    </div>
  );
}
