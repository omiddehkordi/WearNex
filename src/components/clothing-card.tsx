import Image from "next/image";
import type { ClothingItem } from "@/generated/prisma/client";

const CATEGORY_LABELS: Record<ClothingItem["category"], string> = {
  TOP: "Top",
  BOTTOM: "Bottom",
  DRESS: "Dress",
  OUTERWEAR: "Outerwear",
  FOOTWEAR: "Footwear",
  ACCESSORY: "Accessory",
};

export function ClothingCard({
  item,
  onDelete,
}: {
  item: ClothingItem;
  onDelete?: (id: string) => void;
}) {
  return (
    <div className="group relative overflow-hidden rounded-lg border border-lavender-grey-200 bg-white">
      <div className="relative aspect-square w-full bg-lavender-grey-100">
        <Image
          src={item.imageUrl}
          alt={item.subcategory}
          fill
          sizes="(min-width: 1024px) 220px, 45vw"
          className="object-cover"
        />
      </div>

      <div className="flex flex-col gap-1 p-3">
        <span className="w-fit rounded-full bg-yale-blue-100 px-2 py-0.5 text-xs font-medium text-yale-blue-700">
          {CATEGORY_LABELS[item.category]}
        </span>
        <p className="text-sm font-medium capitalize text-lavender-grey-900">
          {item.subcategory}
        </p>
        <p className="text-xs capitalize text-lavender-grey-500">
          {item.colors.join(", ")} · {item.pattern}
        </p>
      </div>

      {onDelete && (
        <button
          onClick={() => onDelete(item.id)}
          className="absolute right-2 top-2 hidden rounded-full bg-white/90 px-2 py-1 text-xs font-medium text-burnt-peach-600 shadow group-hover:block"
        >
          Remove
        </button>
      )}
    </div>
  );
}
