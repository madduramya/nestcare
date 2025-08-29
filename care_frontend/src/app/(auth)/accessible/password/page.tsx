"use client";

import ProgressBar from "../../../../components/AccessibleComponents/ProgressBar";
import StepHeader from "../../../../components/AccessibleComponents/StepHeader";
import SpeechControls from "../../../../components/AccessibleComponents/speechControls";
import { useUI } from "../Providers";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

const MIN_LEN = 8;

export default function PasswordStep() {
  const router = useRouter();
  const { password, setPassword } = useUI();
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const el = inputRef.current!;
    if (!el.checkValidity()) {
      setError(el.validationMessage || "Please enter your password.");
      el.reportValidity();
      return;
    }
    if (password.length < MIN_LEN) {
      setError(`Password must be at least ${MIN_LEN} characters.`);
      el.focus();
      return;
    }
    router.push("/accessible/confirm");
  };

  return (
    <>
      <StepHeader title="Accessible Sign-In" />
      <ProgressBar />
      <form onSubmit={onSubmit} noValidate className="p-6 space-y-4">
        <h2 className="text-center text-2xl font-semibold">
          Step 2: Your Password
        </h2>
        <p className="text-center text-sm text-gray-600">
          Enter your password to sign in
        </p>

        <label className="block text-sm font-medium" htmlFor="password">
          Password
        </label>
        <input
          ref={inputRef}
          id="password"
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-xl border px-4 py-3 text-sm"
          aria-label="Password"
          aria-invalid={!!error}
          autoComplete="current-password"
          required
          minLength={MIN_LEN}
        />

        {error && (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        <div className="mt-4 flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/accessible/email")}
            className="inline-flex items-center rounded-lg border px-4 py-2 text-sm hover:bg-gray-50"
          >
            ← Back
          </button>

          <button
            type="submit"
            className="inline-flex items-center rounded-lg bg-neutral-900 px-4 py-2 text-sm text-white hover:bg-black"
          >
            Review &amp; Sign In →
          </button>
        </div>

        <hr className="my-6" />
        <SpeechControls />
      </form>
    </>
  );
}
