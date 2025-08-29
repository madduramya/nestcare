"use client";

import * as React from "react";
import { useUI } from "../../app/(auth)/accessible/Providers";

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001";

type Props = {
  transcript?: string; // <-- make it optional
};

export default function SpeechControls({ transcript = "" }: Props) { // <-- default to empty string
  const { rate, setRate } = useUI();
  const [saving, setSaving] = React.useState(false);
  const [status, setStatus] = React.useState<string | null>(null);

  const saveToBackend = async () => {
    setStatus(null);
    const text = transcript.trim();              // <-- now always safe
    if (!text) {
      setStatus("Nothing to save — transcript is empty.");
      return;
    }
    try {
      setSaving(true);
      const res = await fetch(`${API}/speech-logs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          metadata: {
            speechSpeed: rate,
            page: "family-signin",
            at: new Date().toISOString(),
          },
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body?.message || `Failed (${res.status})`);
      setStatus("Saved!");
    } catch (e: any) {
      setStatus(e.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const disabled = saving || transcript.trim().length === 0; // <-- safe due to default

  return (
    <section className="space-y-3">
      <div>
        <div className="mb-2 text-sm font-medium">Speech Speed:</div>
        <div className="flex gap-2 text-sm">
          {(["very-slow", "slow", "normal"] as const).map((r) => (
            <button
              key={r}
              type="button"
              className={`rounded-lg border px-3 py-1 ${rate === r ? "bg-black text-white" : ""}`}
              onClick={() => setRate(r)}
            >
              {r.replace("-", " ")}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={saveToBackend}
          disabled={disabled}
          className="rounded-lg border px-3 py-1 text-sm hover:bg-gray-50 disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save transcript"}
        </button>
        {status && <span className="text-xs text-gray-600">{status}</span>}
      </div>
    </section>
  );
}
