"use client";

import * as React from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { Eye, EyeOff } from "lucide-react";

type FormValues = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;           // collect as string, cast to number before sending
  password: string;
  confirmPassword: string;
};

export default function RegistrationForm() {
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty, isValid },
    reset,
  } = useForm<FormValues>({
    mode: "onChange", // enables live validation for rules below
  });

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setServerError(null);

    // client-side confirm password check
    if (data.password !== data.confirmPassword) {
      setError("confirmPassword", { type: "validate", message: "Passwords do not match" });
      return;
    }

    // phone must be a number for your Nest DTO
    const phoneNum = Number(data.phone);
    if (!Number.isFinite(phoneNum) || data.phone.trim().length < 10) {
      setError("phone", { type: "validate", message: "Enter a valid 10+ digit phone number" });
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        email: data.email.trim().toLowerCase(),
        phone: phoneNum,
        password: data.password,
        confirmPassword: data.confirmPassword,
      };

      const res = await fetch("http://localhost:3002/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = Array.isArray(body?.message)
          ? body.message.join(", ")
          : body?.message || `Registration failed (${res.status})`;
        throw new Error(msg);
      }

      reset();
      window.location.href = "/family-signin";
    } catch (e: any) {
      setServerError(e?.message || "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* First name */}
      <div>
        <label className="block text-sm font-medium text-slate-700">First Name</label>
        <input
          {...register("firstName", { required: "First name is required" })}
          placeholder="Enter your first name"
          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-slate-400"
        />
        {errors.firstName && 
          <p className="mt-1 text-sm text-red-600">{errors.firstName.message}</p>}
      </div>

      {/* Last name */}
      <div>
        <label className="block text-sm font-medium text-slate-700">Last Name</label>
        <input
          {...register("lastName", { required: "Last name is required" })}
          placeholder="Enter your last name"
          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-slate-400"
        />
        {errors.lastName && 
          <p className="mt-1 text-sm text-red-600">{errors.lastName.message}</p>}
      </div>

      {/* Email */}
      <div>
        <label className="block text-sm font-medium text-slate-700">Email Address</label>
        <input
          type="email"
          {...register("email", {
            required: "Email is required",
            pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email" },
          })}
          placeholder="Enter your email"
          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-slate-400"
        />
        {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
      </div>

      {/* Phone */}
      <div>
        <label className="block text-sm font-medium text-slate-700">Phone Number</label>
        <input
          type="tel"
          inputMode="numeric"
          {...register("phone", {
            required: "Phone is required",
            validate: (v) =>
              /^\d{10,}$/.test(v.trim()) || "Enter digits only (min 10)",
          })}
          placeholder="Enter your phone number"
          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-slate-400"
        />
        {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>}
      </div>

      {/* Password */}
      <div>
        <label className="block text-sm font-medium text-slate-700">Password</label>
        <div className="mt-1 relative">
          <input
            type={showPassword ? "text" : "password"}
            {...register("password", { required: "Password is required", minLength: { value: 8, message: "Min 8 characters" } })}
            placeholder="Enter your password"
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-slate-400"
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? 
              <EyeOff className="h-5 w-5" /> 
              : <Eye className="h-5 w-5" />}
          </button>
        </div>
        {errors.password && 
          <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>}
      </div>

      {/* Confirm Password */}
      <div>
        <label className="block text-sm font-medium text-slate-700">Confirm Password</label>
        <div className="mt-1 relative">
          <input
            type={showConfirm ? "text" : "password"}
            {...register("confirmPassword", {
              required: "Confirm your password",
              minLength: { value: 8, message: "Min 8 characters" },
            })}
            placeholder="Re-enter your password"
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-slate-400"
          />
          <button
            type="button"
            onClick={() => setShowConfirm((s) => !s)}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
            aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
          >
            {showConfirm 
              ? <EyeOff className="h-5 w-5" /> 
              : <Eye className="h-5 w-5" />
            }
          </button>
        </div>
        {errors.confirmPassword && 
          <p className="mt-1 text-sm text-red-600">{errors.confirmPassword.message}</p>}
      </div>

      {/* Server error + Submit */}
      {serverError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {serverError}
        </div>
      )}
      <button
        type="submit"
        disabled={!isDirty || !isValid || submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 py-2.5 text-white hover:bg-black disabled:opacity-60"
      >
        {submitting ? "Creating account…" : "Create Account"}
      </button>
    </form>
  );
}
