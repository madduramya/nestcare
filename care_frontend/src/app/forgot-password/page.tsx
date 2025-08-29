// app/forgot-password/page.tsx
'use client';

import { useState } from 'react';

export default function Page() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      const res = await fetch(`${API}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error('Failed to send reset link');
      setSent(true); // don't redirect; email contains the link
    } catch (e: any) {
      setErr(e.message ?? 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-sm py-10">
      <h1 className="text-xl font-semibold mb-4">Forgot password</h1>
      {sent ? (
        <div className="space-y-2">
          <p>We’ve emailed a password reset link to <b>{email}</b>.</p>
          <p className="text-sm text-gray-600">Didn’t get it? Check spam or try again.</p>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-3">
          <input
            type="email"
            className="w-full rounded border px-3 py-2"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <button className="rounded bg-black px-4 py-2 text-white disabled:opacity-60" disabled={loading}>
            {loading ? 'Sending…' : 'Send reset link'}
          </button>
          {err && <p className="text-sm text-red-600">{err}</p>}
        </form>
      )}
    </main>
  );
}
