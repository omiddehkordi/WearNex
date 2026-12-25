import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getOutfitRecommendations } from "@/lib/recommendations";

// JSON version of the recommendations page, for non-browser clients
// (e.g. the planned iOS app). Same logic, via the shared lib function.
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const items = await prisma.clothingItem.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  try {
    const recommendations = await getOutfitRecommendations(items);
    return NextResponse.json(recommendations);
  } catch (error) {
    console.error("Failed to build outfit recommendations:", error);
    return NextResponse.json(
      { error: "Recommendations are unavailable right now. Please try again." },
      { status: 502 }
    );
  }
}
