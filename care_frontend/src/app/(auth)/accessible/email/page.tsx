"use client";

import ProgressBar from "../../../../components/AccessibleComponents/ProgressBar";
import StepHeader from "../../../../components/AccessibleComponents/StepHeader";
import SpeechControls from "../../../../components/AccessibleComponents/speechControls";
import { useUI } from "../Providers";
import { useRouter } from "next/navigation";
import { useState, useRef } from "react";

const EMAIL_PATTERN =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

export default function EmailStep() {
  const router = useRouter();
  const { email, setEmail } = useUI();
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const el = inputRef.current!;
    // Use native validity first
    if (!el.checkValidity()) {
      setError(el.validationMessage || "Please enter your email.");
      el.reportValidity();
      return;
    }
    // Extra guard: strict pattern test
    if (!EMAIL_PATTERN.test(email)) {
      setError("Please enter a valid email address.");
      el.focus();
      return;
    }

    // All good → go next
    router.push("/accessible/password");
  };

  return (
    <>
      <StepHeader title="Accessible Sign-In" />
      <ProgressBar />
      <form onSubmit={onSubmit} noValidate className="p-6 space-y-4">
        <h2 className="text-center text-2xl font-semibold">
          Step 1: Your Email
        </h2>
        <p className="text-center text-sm text-gray-600">
          Please enter the email address you use to sign in
        </p>

        <label className="block text-sm font-medium" htmlFor="email">
          Email Address
        </label>
        <input
          ref={inputRef}
          id="email"
          type="email"
          placeholder="example@gmail.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl border px-4 py-3 text-sm"
          aria-label="Email address"
          aria-invalid={!!error}
          autoComplete="email"
          required
          inputMode="email"
          pattern={EMAIL_PATTERN.source}
        />

        {error && (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        <div className="mt-4">
          <button
            type="submit"
            className="inline-flex items-center rounded-lg bg-neutral-900 px-4 py-2 text-sm text-white hover:bg-black"
          >
            Next Step →
          </button>
        </div>

        <hr className="my-6" />
        <SpeechControls />
      </form>
    </>
  );
}
