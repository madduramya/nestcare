"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, LogIn, Phone, Info, Eye, EyeOff } from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001";

export default function FamilySignInPage() {
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const router = useRouter();

  // local show/hide password state (kept here for one-file simplicity)
  const [show, setShow] = React.useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim().toLowerCase();
    const password = String(form.get("password") ?? "");

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = Array.isArray(body?.message)
          ? body.message.join(", ")
          : body?.message || `Login failed (${res.status})`;
        throw new Error(msg);
      }
      
      // if (body?.accessToken) localStorage.setItem("accessToken", body.accessToken);
      setTimeout(() => router.replace("/onboard"), 0);
    } catch (err: any) {
      setError(err?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[100svh] bg-blue-50 py-8">
      <div className="mx-auto w-full max-w-md rounded-2xl bg-white/80 p-6 shadow-sm ring-1 ring-black/5 backdrop-blur">
        {/* header row */}
        <div className="mb-4 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Back
          </Link>
          <div className="text-xs font-medium text-blue-700">Family Sign-In</div>
        </div>

        {/* title */}
        <header className="mb-6 text-center">
          <h1 className="text-2xl font-semibold">Sign In</h1>
          <p className="mt-1 text-sm text-gray-600">
            Quick access for family members and caregivers
          </p>
        </header>

        {/* form */}
        <form className="space-y-4" onSubmit={onSubmit}>
          {/* Email */}
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium">
              Email Address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm shadow-inner outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter your email"
            />
          </div>

          {/* Password (inline, matches your visual) */}
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={show ? "text" : "password"}
                autoComplete="current-password"
                required
                placeholder="Enter your password"
                className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 pr-10 text-sm shadow-inner outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute inset-y-0 right-2 inline-flex items-center justify-center rounded-md p-1 text-gray-500 hover:bg-gray-100"
                aria-label={show ? "Hide password" : "Show password"}
              >
                {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
              </button>
            </div>
          </div>

          {/* small row */}
          <div className="flex items-center justify-between">
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="remember"
                className="size-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              Remember me
            </label>

            <Link href="/forgot-password" className="text-sm text-blue-700 hover:underline">
              Forgot password?
            </Link>
          </div>

          {/* error */}
          {error && (
            <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* submit */}
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 py-2.5 text-white shadow-sm hover:bg-black disabled:opacity-60"
          >
            <LogIn className="size-4" aria-hidden />
            <span>{loading ? "Signing in..." : "Sign In"}</span>
          </button>

          {/* divider */}
          <div className="relative py-2 text-center">
            <span className="relative z-10 bg-white px-3 text-xs text-gray-500">OR</span>
            <span className="absolute left-0 top-1/2 block h-px w-full -translate-y-1/2 bg-gray-200" />
          </div>

          {/* Social buttons (placeholders — wire up later if needed) */}
          <button
            type="button"
            className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm hover:bg-gray-50"
          >
            Continue with Google
          </button>
          <button
            type="button"
            className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm hover:bg-gray-50"
          >
            Continue with Apple
          </button>
        </form>

        {/* security note */}
        <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs text-gray-600">
          <div className="flex items-start gap-2">
            <span className="mt-0.5 inline-block size-2 rounded-full bg-green-500" />
            <p className="leading-relaxed">
              <strong className="font-semibold">Secure Access</strong> — This login provides
              access to manage care settings and user preferences. Ensure you have permission to
              access this account.
            </p>
          </div>
        </div>

        {/* help rows */}
        <div className="mt-6 space-y-3 text-xs text-gray-600">
          <p className="text-center">Need to create an account?</p>
          <hr className="border-gray-200" />
          <p className="text-center text-black text-md">
            <Link href="/">Contact Support for Account Setup</Link>
          </p>

          <div className="rounded-xl border border-gray-200">
            <div className="flex items-center justify-between gap-2 p-2">
              <span className="text-gray-500">Having trouble signing in?</span>
            </div>

            <div className="grid gap-2 p-2 sm:grid-cols-2">
              <a
                href="tel:18002273435"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm hover:bg-gray-50"
              >
                <Phone className="size-4" />
                Call Support: 1-800-CARE-HELP
              </a>
              <a
                href="mailto:support@careconnect.com"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm hover:bg-gray-50"
              >
                <Info className="size-4" />
                Email: support@careconnect.com
              </a>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
