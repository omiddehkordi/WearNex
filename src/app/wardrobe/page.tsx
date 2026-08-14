"use client";

import { useEffect, useState } from "react";
import type { ClothingItem } from "@/generated/prisma/client";
import { UploadForm } from "@/components/upload-form";
import { ClothingCard } from "@/components/clothing-card";

export default function WardrobePage() {
  const [items, setItems] = useState<ClothingItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/wardrobe")
      .then((response) => response.json())
      .then((body) => setItems(body.items ?? []))
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(id: string) {
    setItems((current) => current.filter((item) => item.id !== id));
    await fetch(`/api/wardrobe/${id}`, { method: "DELETE" });
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10">
      <div>
        <h1 className="text-2xl font-semibold text-lavender-grey-900">
          Your wardrobe
        </h1>
        <p className="text-sm text-lavender-grey-600">
          {items.length} item{items.length === 1 ? "" : "s"} uploaded
        </p>
      </div>

      <UploadForm onUploaded={(item) => setItems((current) => [item, ...current])} />

      {loading ? (
        <p className="text-sm text-lavender-grey-500">Loading wardrobe...</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-lavender-grey-500">
          No items yet — upload a photo above to get started.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {items.map((item) => (
            <ClothingCard key={item.id} item={item} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
