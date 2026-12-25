import { getServerSession } from "next-auth";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getOutfitRecommendations, type OutfitRecommendations } from "@/lib/recommendations";
import { OutfitCard } from "@/components/outfit-card";

export default async function RecommendationsPage() {
  const session = await getServerSession(authOptions);
  const items = await prisma.clothingItem.findMany({
    where: { userId: session!.user.id },
    orderBy: { createdAt: "desc" },
  });

  // Called directly rather than via fetch("/api/recommendations"): this
  // already runs on the server, so an HTTP hop to our own API would only
  // add latency and require forwarding the session cookie.
  let recommendations: OutfitRecommendations | null = null;
  try {
    recommendations = await getOutfitRecommendations(items);
  } catch (error) {
    console.error("Failed to build outfit recommendations:", error);
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10">
      <div>
        <h1 className="text-2xl font-semibold text-lavender-grey-900">
          Recommended outfits
        </h1>
        <p className="text-sm text-lavender-grey-600">
          Built from the {items.length} item{items.length === 1 ? "" : "s"} in
          your wardrobe.
        </p>
      </div>

      {recommendations && recommendations.skippedItemCount > 0 && (
        <p className="text-sm text-burnt-peach-600">
          {recommendations.skippedItemCount} older upload
          {recommendations.skippedItemCount === 1 ? "" : "s"} can&apos;t be
          matched yet. Re-upload to include{" "}
          {recommendations.skippedItemCount === 1 ? "it" : "them"} in outfits.
        </p>
      )}

      {items.length === 0 ? (
        <p className="text-sm text-lavender-grey-500">
          Upload some clothing to your{" "}
          <Link href="/wardrobe" className="font-medium text-yale-blue-600">
            wardrobe
          </Link>{" "}
          to get outfit recommendations.
        </p>
      ) : recommendations === null ? (
        <p className="text-sm text-lavender-grey-500">
          Recommendations are unavailable right now. Please try again in a
          moment.
        </p>
      ) : recommendations.outfits.length === 0 ? (
        <p className="text-sm text-lavender-grey-500">
          No outfit pairings yet — add a few more pieces (tops, bottoms, or a
          dress) so we have something to combine.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recommendations.outfits.map((outfit) => (
            <OutfitCard key={outfit.id} outfit={outfit} />
          ))}
        </div>
      )}
    </div>
  );
}
