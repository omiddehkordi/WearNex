import { getServerSession } from "next-auth";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const CATEGORY_LABELS: Record<string, string> = {
  TOP: "Tops",
  BOTTOM: "Bottoms",
  DRESS: "Dresses",
  OUTERWEAR: "Outerwear",
  FOOTWEAR: "Footwear",
  ACCESSORY: "Accessories",
};

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  const [total, byCategory] = await Promise.all([
    prisma.clothingItem.count({ where: { userId: session!.user.id } }),
    prisma.clothingItem.groupBy({
      by: ["category"],
      where: { userId: session!.user.id },
      _count: true,
    }),
  ]);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10">
      <div>
        <h1 className="text-2xl font-semibold text-lavender-grey-900">
          Welcome back{session?.user?.name ? `, ${session.user.name}` : ""}
        </h1>
        <p className="text-sm text-lavender-grey-600">
          Here&apos;s what&apos;s in your closet.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard label="Total items" value={total} highlight />
        {byCategory.map((group: { category: string; _count: number }) => (
          <StatCard
            key={group.category}
            label={CATEGORY_LABELS[group.category]}
            value={group._count}
          />
        ))}
      </div>

      <div className="flex gap-4">
        <Link
          href="/wardrobe"
          className="rounded-md bg-burnt-peach-500 px-4 py-2 text-sm font-semibold text-white hover:bg-burnt-peach-600"
        >
          Upload clothing
        </Link>
        <Link
          href="/recommendations"
          className="rounded-md border border-lavender-grey-300 px-4 py-2 text-sm font-semibold text-lavender-grey-700 hover:bg-white"
        >
          See recommendations
        </Link>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  highlight,
}: {
  label: string;
  value: number;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border p-4 ${
        highlight
          ? "border-burnt-peach-200 bg-burnt-peach-50"
          : "border-lavender-grey-200 bg-white"
      }`}
    >
      <p className="text-2xl font-semibold text-lavender-grey-900">{value}</p>
      <p className="text-xs text-lavender-grey-500">{label}</p>
    </div>
  );
}
