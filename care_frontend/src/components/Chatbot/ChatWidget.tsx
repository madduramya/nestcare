"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Msg = { from: "user" | "bot"; text: string };
type Provider = {
  id: number;
  name: string;
  city: string;
  zip: string;
  pricingPerMonth: number;
  phone: string;
};

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:3001";

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      from: "bot",
      text: "Hi! Ask for providers by city/ZIP, phone/price of a specific provider, cheapest options, or total count.",
    },
  ]);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(false);
  const listEndRef = useRef<HTMLDivElement | null>(null);
  const latestReqRef = useRef<string | null>(null);

  const disclaimer =
    "This chatbot provides general information only. For emergencies, call 112.";

  const suggestions = useMemo(
    () => [
      "Providers in Hyderabad",
      'Phone number of "Sunrise Elder Care"',
      'Price of "Green Meadows Home"',
    ],
    []
  );

  // Clear provider list when the panel is closed
  useEffect(() => {
    if (!open) setProviders([]);
  }, [open]);

  // Auto-scroll to latest message
  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, providers]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);


function newReqId() {
  return Math.random().toString(36).slice(2);
}

async function send(textOverride?: string) {
  const text = (textOverride ?? input).trim();
  if (!text || loading) return;

  const reqId = newReqId();
  latestReqRef.current = reqId;

  setMsgs((m) => [...m, { from: "user", text }]);
  setInput("");
  setLoading(true);

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    const res = await fetch(`${BACKEND_URL}/chat/message`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (latestReqRef.current !== reqId) return; // ignore stale/out-of-order

    if (!res.ok) {
      const serverText = await res.text().catch(() => "");
      throw new Error(`HTTP ${res.status} ${res.statusText}${serverText ? " – " + serverText : ""}`);
    }

    const data = await res.json();
    const reply = data.reply || "Okay.";
    const list = Array.isArray(data.providers) ? data.providers : [];

    setProviders(list);
    setMsgs((m) => [...m, { from: "bot", text: reply }]);
  } catch (e: any) {
    if (latestReqRef.current !== reqId) return; // ignore stale
    const msg = e?.name === "AbortError"
      ? "Request timed out. Please try again."
      : (e?.message || "Unknown error");
    setMsgs((m) => [...m, { from: "bot", text: `Sorry: ${msg}` }]); // only once
    setProviders([]);
  } finally {
    if (latestReqRef.current === reqId) setLoading(false);
  }
}

  return (
    <div className="chatbot" data-theme="dark" aria-live="polite">
      {!open && (
        <button
          className="chat-bubble"
          onClick={() => setOpen(true)}
          aria-label="Open chat"
        >
          💬
        </button>
      )}

      {open && (
        <div className="chat-panel" role="dialog" aria-label="Chat panel">
          <div className="chat-header">
            <strong>Provider Assistant</strong>
            <button onClick={() => setOpen(false)} aria-label="Close">
              ✖
            </button>
          </div>

          <div className="chat-body">
            {msgs.map((m, i) => (
              <div key={i} className={`msg ${m.from}`}>
                {m.text}
              </div>
            ))}

            {providers.length > 0 && (
              <div className="msg bot">
                <div>
                  <strong>Providers:</strong>
                </div>
                <ul style={{ paddingLeft: 16, margin: 0 }}>
                  {providers.map((p) => (
                    <li key={p.id}>
                      {p.name} — {p.city} {p.zip} — ₹
                      {p.pricingPerMonth.toLocaleString()} — {p.phone}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div ref={listEndRef} />
          </div>

          <div className="suggestions">
            {suggestions.map((s, i) => (
              <button key={i} onClick={() => send(s)} disabled={loading}>
                {s}
              </button>
            ))}
          </div>

          <div className="input-row">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") send();
              }}
              placeholder="Type a message..."
              aria-label="Message input"
              disabled={loading}
            />
            <button onClick={() => send()} disabled={loading}>
              {loading ? "…" : "Send"}
            </button>
          </div>

          <div className="disclaimer">{disclaimer}</div>
        </div>
      )}
    </div>
  );
}