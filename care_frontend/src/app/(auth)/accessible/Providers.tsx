// Providers.tsx
"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

type Rate = "very-slow" | "slow" | "normal";

type UIContextType = {
  // existing
  darkMode: boolean;
  toggleDarkMode: () => void;
  speechOn: boolean;
  toggleSpeech: () => void;
  rate: Rate;
  setRate: (r: Rate) => void;

  // NEW: auth-in-progress
  email: string;
  setEmail: (v: string) => void;
  password: string;
  setPassword: (v: string) => void;
};

const UIContext = createContext<UIContextType | null>(null);

export const useUI = () => {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUI must be used inside Providers");
  return ctx;
};

export default function Providers({ children }: { children: React.ReactNode }) {
  // existing UI states
  const [darkMode, setDarkMode] = useState(false);
  const [speechOn, setSpeechOn] = useState(false);
  const [rate, setRate] = useState<Rate>("slow");

  // NEW: auth states (DO NOT persist password)
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // keep your existing localStorage hydration ONLY for UI prefs
  useEffect(() => {
    const dm = localStorage.getItem("darkMode");
    const so = localStorage.getItem("speechOn");
    const rt = localStorage.getItem("rate") as Rate | null;
    if (dm) setDarkMode(dm === "1");
    if (so) setSpeechOn(so === "1");
    if (rt && ["very-slow", "slow", "normal"].includes(rt)) setRate(rt);
  }, []);

  useEffect(
    () => localStorage.setItem("darkMode", darkMode ? "1" : "0"),
    [darkMode]
  );
  useEffect(
    () => localStorage.setItem("speechOn", speechOn ? "1" : "0"),
    [speechOn]
  );
  useEffect(() => localStorage.setItem("rate", rate), [rate]);

  const value = useMemo(
    () => ({
      darkMode,
      toggleDarkMode: () => setDarkMode((v) => !v),
      speechOn,
      toggleSpeech: () => setSpeechOn((v) => !v),
      rate,
      setRate,

      // expose auth
      email,
      setEmail,
      password,
      setPassword,
    }),
    [darkMode, speechOn, rate, email, password]
  );

  return (
    <UIContext.Provider value={value}>
      <div className={darkMode ? "dark-theme" : "light-theme"}>{children}</div>
    </UIContext.Provider>
  );
}
