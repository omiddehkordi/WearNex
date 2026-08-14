"use client";

import { useRef, useState } from "react";
import type { ClothingItem } from "@/generated/prisma/client";

export function UploadForm({
  onUploaded,
}: {
  onUploaded: (item: ClothingItem) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "error">(
    "idle"
  );
  const [error, setError] = useState<string | null>(null);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setPreview(file ? URL.createObjectURL(file) : null);
    setError(null);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const file = inputRef.current?.files?.[0];
    if (!file) return;

    setStatus("uploading");
    setError(null);

    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch("/api/wardrobe", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      setError(body.error ?? "Upload failed");
      setStatus("error");
      return;
    }

    const { item } = await response.json();
    onUploaded(item);
    setStatus("idle");
    setPreview(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-lg border border-dashed border-lavender-grey-300 bg-white p-6"
    >
      <div className="flex items-center gap-4">
        {preview && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt="Selected preview"
            className="h-20 w-20 rounded-md object-cover"
          />
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="text-sm text-lavender-grey-600"
        />
      </div>

      {error && <p className="text-sm text-burnt-peach-600">{error}</p>}

      <button
        type="submit"
        disabled={!preview || status === "uploading"}
        className="w-fit rounded-md bg-burnt-peach-500 px-4 py-2 text-sm font-semibold text-white hover:bg-burnt-peach-600 disabled:opacity-60"
      >
        {status === "uploading" ? "Classifying..." : "Add to wardrobe"}
      </button>
    </form>
  );
}
