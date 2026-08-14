"use client";

import { useState, FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      setError(body.error ?? "Something went wrong");
      setLoading(false);
      return;
    }

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      setError("Account created, but login failed. Try logging in.");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="mx-auto flex max-w-sm flex-col gap-6 px-6 py-16">
      <h1 className="text-2xl font-semibold text-lavender-grey-900">
        Create your account
      </h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-lavender-grey-700">Name</span>
          <input
            type="text"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="rounded-md border border-lavender-grey-300 px-3 py-2 outline-none focus:border-yale-blue-400"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-lavender-grey-700">Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="rounded-md border border-lavender-grey-300 px-3 py-2 outline-none focus:border-yale-blue-400"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-lavender-grey-700">
            Password
          </span>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="rounded-md border border-lavender-grey-300 px-3 py-2 outline-none focus:border-yale-blue-400"
          />
        </label>

        {error && <p className="text-sm text-burnt-peach-600">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-burnt-peach-500 px-4 py-2 text-sm font-semibold text-white hover:bg-burnt-peach-600 disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Sign up"}
        </button>
      </form>

      <p className="text-sm text-lavender-grey-600">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-yale-blue-600">
          Log in
        </Link>
      </p>
    </div>
  );
}
