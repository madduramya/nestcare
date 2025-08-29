"use client";

import { useState } from "react";
import { useForm, Controller, SubmitHandler } from "react-hook-form";

type WhoFor = "Myself" | "Parent" | "Child" | "Relative" | "Caregiver";
type ServiceType = "At Home" | "At Center" | "Virtual" | "Not Sure";
type ServiceNeed =
  | "Elderly Care"
  | "Autism Support"
  | "Disability Assistance"
  | "Companionship"
  | "Rehabilitation Assistance"
  | "In-Home Support"
  | "Respite Care (family relief)"
  | "Not Sure Yet – help me decide";

const WHO_FOR_OPTIONS: WhoFor[] = [
  "Myself",
  "Parent",
  "Child",
  "Relative",
  "Caregiver",
];

const SERVICE_NEED_OPTIONS: ServiceNeed[] = [
  "Elderly Care",
  "Autism Support",
  "Disability Assistance",
  "Companionship",
  "Rehabilitation Assistance",
  "In-Home Support",
  "Respite Care (family relief)",
  "Not Sure Yet – help me decide",
];

const SERVICE_TYPE_OPTIONS: ServiceType[] = [
  "At Home",
  "At Center",
  "Virtual",
  "Not Sure",
];

type FormValues = {
  fullName: string;
  phone: string;
  email: string;
  whoFor: WhoFor;
  age: number;
  cityOrZip: string;
  services: ServiceNeed[];
  description?: string;
  preferredType?: ServiceType;
};

export default function OnboardingForm() {
  const [submitted, setSubmitted] = useState<FormValues | null>(null);
  const {
    register, // tells RHF which key in your form data this input writes to.
    control, // control for managing complex inputs like checkboxes
    handleSubmit, // handleSubmit for form submission
    formState: { errors, isSubmitting, isValid },
    reset,
    watch, // Watch for changes in form values
  } = useForm<FormValues>({
    // useform hook
    mode: "onChange",
    defaultValues: {
      services: [], // default value for checkbox group
    },
  });

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    //FormValues - RHF knows your fields when you register them
    //safe typing
    console.log("Form payload:", data);
    setSubmitted(data);
    // backend API call can be added here
    reset();
  };

  const services = watch("services"); // means validate as the user types/changes

  return (
    <div className="w-full max-w-2xl rounded-2xl border border-neutral-300 bg-white p-6 shadow-sm">
      <h1 className="text-center text-lg font-extrabold tracking-wide">
        CARE — QUICK ONBOARDING FORM
      </h1>
      <p className="mt-2 text-center text-sm text-neutral-600">
        Tell us who needs care, and we&apos;ll recommend the best services for
        you. This takes less than 2 minutes.
      </p>

      <form className="mt-6 space-y-6" onSubmit={handleSubmit(onSubmit)}>
        {/* will call this only if validations pass. */}
        {/* Step 1 */}
        <section>
          <h2 className="mb-3 font-semibold">Step 1: Contact Information</h2>

          <div className="space-y-3">
            <div>
              <input
                type="text"
                placeholder="Full Name"
                aria-invalid={!!errors.fullName || undefined}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 outline-none focus:border-black"
                {...register("fullName", {
                  //rules
                  required: "Full name is required",
                  minLength: {
                    value: 3,
                    message: "Too short, Minimum length is 3",
                  },
                })}
              />
              {errors.fullName && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div>
              <input
                type="tel"
                inputMode="tel"
                placeholder="Phone Number"
                aria-invalid={!!errors.phone || undefined}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 outline-none focus:border-black"
                {...register("phone", {
                  //rules
                  required: "Phone number is required",
                  pattern: {
                    value: /^[0-9+\-()\s]{10,20}$/,
                    message: "Enter a valid phone number",
                  },
                })}
              />
              {errors.phone && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div>
              <input
                type="email"
                placeholder="Email Address"
                aria-invalid={!!errors.email || undefined}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 outline-none focus:border-black"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value:
                      /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/,
                    message: "Enter a valid email",
                  },
                })}
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.email.message}
                </p>
              )}
            </div>

            <p className="text-xs text-neutral-500">
              We&apos;ll use this to send your care matches and follow up if
              needed.
            </p>
          </div>
        </section>
        {/* Step 2 */}
        <section>
          <h2 className="mb-3 font-semibold">Step 2: Who Needs Care?</h2>

          <div className="space-y-3">
            <div>
              <select
                aria-invalid={!!errors.whoFor || undefined}
                className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 outline-none focus:border-black"
                defaultValue=""
                {...register("whoFor", { required: "Please choose an option" })}
              >
                <option value="" disabled>
                  I am filling this form for
                </option>
                {WHO_FOR_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              {errors.whoFor && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.whoFor.message}
                </p>
              )}
            </div>

            <div>
              <input
                type="number"
                placeholder="Age of the person needing care (approx is okay)"
                aria-invalid={!!errors.age || undefined}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 outline-none focus:border-black"
                {...register("age", {
                  required: "Age is required",
                  min: { value: 0, message: "Age cannot be negative" },
                  max: { value: 120, message: "Please enter a realistic age" },
                })}
              />
              {errors.age && (
                <p className="mt-1 text-sm text-red-600">{`${errors.age.message}`}</p>
              )}
            </div>

            <div>
              <input
                type="text"
                placeholder="Zip Code / City"
                aria-invalid={!!errors.cityOrZip || undefined}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 outline-none focus:border-black"
                {...register("cityOrZip", {
                  required: "City or Zip is required",
                  minLength: { value: 2, message: "Too short" },
                })}
              />
              {errors.cityOrZip && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.cityOrZip.message}
                </p>
              )}
            </div>
          </div>
        </section>
        {/* Step 3 */}
        <section>
          <h2 className="mb-2 font-semibold">
            Step 3: What Are You Looking For?
          </h2>
          <p className="mb-3 text-xs text-neutral-600">
            Select one or more areas of support needed.
          </p>

          <Controller //controller for checkbox group
            // to manage multiple checkbox inputs
            name="services"
            control={control}
            rules={{
              validate: (value) =>
                (value && value.length > 0) ||
                "Select at least one area of support",
            }}
            render={({ field }) => (
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                {SERVICE_NEED_OPTIONS.map((opt) => {
                  const checked = field.value?.includes(opt) ?? false;
                  return (
                    <label
                      key={opt}
                      className="flex items-center gap-2 rounded-lg border border-neutral-200 p-2"
                    >
                      <input
                        type="checkbox"
                        value={opt}
                        checked={checked}
                        onChange={(e) => {
                          const { checked } = e.target;
                          if (checked) {
                            field.onChange([...(field.value ?? []), opt]);
                          } else {
                            field.onChange(
                              (field.value ?? []).filter((v) => v !== opt)
                            );
                          }
                        }}
                      />
                      <span className="text-sm">{opt}</span>
                    </label>
                  );
                })}
              </div>
            )}
          />
          {errors.services && (
            <p className="mt-1 text-sm text-red-600">
              {errors.services.message as string}
            </p>
          )}

          <div className="mt-3">
            <textarea
              placeholder="Describe your needs (optional)"
              className="w-full min-h-24 rounded-xl border border-neutral-300 px-3 py-2 outline-none focus:border-black"
              {...register("description")}
            />
          </div>
        </section>
        {/* Step 4 */}
        <section>
          <h2 className="mb-3 font-semibold">Step 4: Preferences</h2>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="md:col-span-2">
              <select
                className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 outline-none focus:border-black"
                defaultValue=""
                {...register("preferredType")}
              >
                <option value="" disabled>
                  Preferred Type of Service
                </option>
                {SERVICE_TYPE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>
        <div className="pt-2">
          <button
            type="submit"
            disabled={isSubmitting || !isValid}
            className="w-full rounded-xl bg-neutral-900 px-4 py-2.5 text-white disabled:opacity-60"
          >
            {isSubmitting ? "Submitting..." : "SUBMIT"}
          </button>
        </div>
      </form>

      {/* {submitted && (
        <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm">
          <p className="font-medium">Thanks! Your request was submitted.</p>
          <pre className="mt-2 overflow-auto rounded-lg bg-white p-3 text-xs">
            {JSON.stringify(submitted, null, 2)}
          </pre>
        </div>
      )} */}

      {/* Tiny helper below the card */}
      {/* <div className="mt-3 text-center text-xs text-neutral-500">
        Selected services: {services?.length ?? 0}
      </div> */}
    </div>
  );
}