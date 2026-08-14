"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/wardrobe", label: "Wardrobe" },
  { href: "/recommendations", label: "Recommendations" },
];

export function Navbar() {
  const { data: session, status } = useSession();
  const pathname = usePathname();

  return (
    <header className="border-b border-lavender-grey-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-lg font-semibold text-lavender-grey-900">
          Style<span className="text-burnt-peach-500">GPT</span>
        </Link>

        {status === "authenticated" && (
          <nav className="hidden gap-6 sm:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  pathname.startsWith(link.href)
                    ? "text-burnt-peach-600"
                    : "text-lavender-grey-600 hover:text-lavender-grey-900"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-4">
          {status === "authenticated" ? (
            <>
              <span className="hidden text-sm text-lavender-grey-500 sm:inline">
                {session.user?.name ?? session.user?.email}
              </span>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="rounded-md border border-lavender-grey-300 px-3 py-1.5 text-sm font-medium text-lavender-grey-700 hover:bg-lavender-grey-50"
              >
                Sign out
              </button>
            </>
          ) : status === "unauthenticated" ? (
            <>
              <Link
                href="/login"
                className="text-sm font-medium text-lavender-grey-700 hover:text-lavender-grey-900"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-burnt-peach-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-burnt-peach-600"
              >
                Sign up
              </Link>
            </>
          ) : null}
        </div>
      </div>
    </header>
  );
}
