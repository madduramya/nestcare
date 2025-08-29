'use client';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

function useResetToken() {
  const params = useParams<{ slug?: string[] }>();
  const search = useSearchParams();
  return params?.slug?.[0] || search.get('token') || '';
}

export default function ResetPasswordPage() {
  const router = useRouter();
  const token = useResetToken();
  const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

  // normalize ?token=... to /reset-password/<token> (optional)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hasQuery = new URLSearchParams(window.location.search).has('token');
    if (token && hasQuery) router.replace(`/reset-password/${encodeURIComponent(token)}`);
  }, [token, router]);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [ok, setOk] = useState(false); // ✅ success state

  const mismatch = useMemo(
    () => confirmPassword && newPassword !== confirmPassword,
    [newPassword, confirmPassword]
  );

  // ✅ after success, redirect with a short delay
  useEffect(() => {
    if (!ok) return;
    const t = setTimeout(() => router.push('/family-signin'), 1200);
    return () => clearTimeout(t);
  }, [ok, router]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return setErr('Missing reset token.');
    if (mismatch) return;

    setSubmitting(true);
    setErr(null);

    try {
      const res = await fetch(`${API}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword, confirmPassword }),
      });

      const text = await res.text();
      let body: any = null;
      try { body = text ? JSON.parse(text) : null; } catch {}

      if (!res.ok) {
        const msg = Array.isArray(body?.message)
          ? body.message.join(', ')
          : body?.message ?? text ?? 'Reset failed';
        throw new Error(msg);
      }

      setOk(true);         // ✅ show success banner
      setNewPassword('');  // optional: clear fields
      setConfirmPassword('');
    } catch (e: any) {
      setErr(e.message ?? 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  }

  if (!token) return <main className="p-6">Invalid reset link.</main>;

  return (
    <main className="max-w-sm mx-auto py-10 space-y-4">
      <h1 className="text-xl font-semibold">Set a new password</h1>

      {/* ✅ success banner */}
      {ok && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-green-200 bg-green-50 px-3 py-2 text-green-700"
        >
          ✅ Password updated successfully. Redirecting…
        </div>
      )}

      {/* form stays visible but disabled after success */}
      <form onSubmit={onSubmit} className="space-y-3">
        <label className="block text-sm font-medium text-slate-700">New Password</label>
        <input
          type="password"
          minLength={6}
          required
          placeholder="New password"
          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-slate-400"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          disabled={ok} // disable inputs after success
        />

        <label className="block text-sm font-medium text-slate-700">Confirm Password</label>
        <input
          type="password"
          minLength={6}
          required
          placeholder="Confirm new password"
          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-slate-400"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          disabled={ok}
        />

        {mismatch && <p className="text-sm text-red-600">Passwords do not match.</p>}

        <button
          type="submit"
          disabled={submitting || mismatch || ok}
          className="rounded bg-black px-4 py-2 text-white disabled:opacity-60"
        >
          {submitting ? 'Updating…' : 'Update password'}
        </button>

        {err && <p className="text-sm text-red-600">{err}</p>}
      </form>
    </main>
  );
}
