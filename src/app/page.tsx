import Link from "next/link";

export default function Home() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col items-center gap-8 px-6 py-24 text-center">
      <span className="rounded-full bg-soft-peach-100 px-4 py-1 text-sm font-medium text-soft-peach-700">
        Your closet, understood
      </span>
      <h1 className="text-4xl font-bold tracking-tight text-lavender-grey-900 sm:text-5xl">
        Upload your clothes. Get outfits back.
      </h1>
      <p className="max-w-2xl text-lg text-lavender-grey-600">
        StyleGPT scans photos of your clothing, catalogs your wardrobe
        automatically, and recommends outfits built from pieces you already
        own.
      </p>
      <div className="flex gap-4">
        <Link
          href="/register"
          className="rounded-md bg-burnt-peach-500 px-6 py-3 text-sm font-semibold text-white hover:bg-burnt-peach-600"
        >
          Get started
        </Link>
        <Link
          href="/login"
          className="rounded-md border border-lavender-grey-300 px-6 py-3 text-sm font-semibold text-lavender-grey-700 hover:bg-white"
        >
          Log in
        </Link>
      </div>

      <div className="mt-12 grid gap-6 text-left sm:grid-cols-3">
        <Feature
          title="Snap a photo"
          description="Upload a picture of any item in your closet."
        />
        <Feature
          title="Auto-classified"
          description="Category, color, and style are tagged automatically."
        />
        <Feature
          title="Outfit ideas"
          description="Get outfit pairings built from pieces you own."
        />
      </div>
    </div>
  );
}

function Feature({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-lg border border-lavender-grey-200 bg-white p-5">
      <h3 className="font-semibold text-lavender-grey-900">{title}</h3>
      <p className="mt-1 text-sm text-lavender-grey-600">{description}</p>
    </div>
  );
}
