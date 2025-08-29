'use client';
import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function Gate() {
  const q = useSearchParams();
  const router = useRouter();
  const token = q.get('token');
  useEffect(() => {
    if (token) router.replace(`/reset-password/${encodeURIComponent(token)}`);
  }, [token, router]);
  return <main className="p-6">Loading…</main>;
}


