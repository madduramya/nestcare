// app/(auth)/accessible/confirm/page.tsx
"use client";

import * as React from "react";
import ProgressBar from "@/components/AccessibleComponents/ProgressBar";
import StepHeader from "@/components/AccessibleComponents/StepHeader";
import SpeechControls from "@/components/AccessibleComponents/speechControls";
import { StepNav } from "@/components/AccessibleComponents/StepNav";
import { useUI } from "../Providers";
import { useSpeech } from "@/hooks/useSpeech";

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001";


export default function ConfirmPage() {
  // Auth UI state
  const { email, password } = useUI();
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Speech state
  const { start, stop, listening, transcript, setTranscript } = useSpeech("en-US");
  const [status, setStatus] = React.useState<string | null>(null);

  // --- Actions ---
  const onSubmit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        credentials: "include",
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body?.message || `Login failed (${res.status})`);

      // On success you can redirect or keep user here to continue speaking
      window.location.href = "/dashboard";
    } catch (e: any) {
      setError(e.message ?? "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  // Optional manual save function (used by SpeechControls' "Save" button, if it has one)
  const saveToBackend = async () => {
    const text = transcript?.trim();
    if (!text) return;
    setStatus("Saving…");
    try {
      const res = await fetch(`${API}/speech-logs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          metadata: {
            page: "confirm",
            at: new Date().toISOString(),
          },
        }),
        credentials: "include",
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body?.message || `Failed (${res.status})`);
      setStatus("Saved!");
    } catch (e: any) {
      setStatus(e.message || "Save failed");
    }
  };

  // Auto-save whenever transcript changes and is non-empty
  React.useEffect(() => {
    const text = transcript?.trim();
    if (!text) return;

    (async () => {
      setStatus("Saving…");
      try {
        const res = await fetch(`${API}/speech-logs`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text,
            metadata: {
              page: "confirm",
              at: new Date().toISOString(),
            },
          }),
          credentials: "include",
        });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body?.message || `Failed (${res.status})`);
        setStatus("Saved!");
      } catch (e: any) {
        setStatus(e.message || "Save failed");
      }
    })();
  }, [transcript]);

  const masked = password ? "•".repeat(Math.min(password.length, 12)) : "";

  return (
    <>
      <StepHeader title="Accessible Sign-In" />
      <ProgressBar />

      <div className="p-6 space-y-6 max-w-2xl mx-auto">
        <h2 className="text-center text-2xl font-semibold">Step 3: Confirm</h2>
        <p className="text-center text-sm text-gray-600">
          Please check your information before signing in.
        </p>

        <div className="space-y-3 rounded-xl bg-gray-50 p-4">
          <div className="flex items-center justify-between rounded-lg bg-white p-3 ring-1 ring-gray-200">
            <div>
              <div className="text-sm font-medium">Email:</div>
              <div className="text-sm text-gray-700">
                {email || "(not provided)"}
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-white p-3 ring-1 ring-gray-200">
            <div>
              <div className="text-sm font-medium">Password:</div>
              <div className="text-sm text-gray-700">
                {masked || "(not provided)"}
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="flex items-center gap-3">
          <StepNav backHref="/accessible/password" nextLabel=" " primary={false} />
          <button
            onClick={onSubmit}
            disabled={submitting}
            className="inline-flex items-center rounded-lg bg-neutral-900 px-4 py-2 text-sm text-white hover:bg-black disabled:opacity-60"
          >
            {submitting ? "Signing In..." : "Sign In Now"}
          </button>
        </div>

        <hr className="my-6" />

        {/* Speech section */}
        <section className="space-y-4 p-6 rounded-xl ring-1 ring-gray-200">
          <h3 className="text-lg font-semibold">Speak & Save</h3>

          <div className="flex items-center gap-2">
            <button onClick={start} className="rounded border px-3 py-1">Start talking</button>
            <button onClick={stop} className="rounded border px-3 py-1">Stop</button>
            {listening && <span>🎙️ Listening…</span>}
          </div>

          <textarea
            className="w-full rounded border p-2 h-28"
            placeholder="Transcript appears here automatically…"
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
          />

          {status && <p className="text-sm text-gray-600">{status}</p>}

          {/* Pass transcript (and optional handlers) to prevent .trim() crash inside SpeechControls */}
          <SpeechControls
            transcript={transcript}
            onSave={saveToBackend}
            start={start}
            stop={stop}
            listening={listening}
            setTranscript={setTranscript}
          />
        </section>
      </div>
    </>
  );
}
