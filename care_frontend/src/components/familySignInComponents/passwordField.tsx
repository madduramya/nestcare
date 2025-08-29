"use client";
import * as React from "react";
import { Eye, EyeOff } from "lucide-react";

type Props = React.InputHTMLAttributes<HTMLInputElement> & { label?: string };

export default function PasswordField({
  id = "password",
  name = "password",
  label = "Password",
  placeholder = "Enter your password",
  ...rest
}: Props) {
  const [show, setShow] = React.useState(false);
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">{label}</label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={show ? "text" : "password"}
          placeholder={placeholder}
          className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 pr-10 text-sm shadow-inner outline-none focus:ring-2 focus:ring-blue-500"
          {...rest}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="absolute inset-y-0 right-2 inline-flex items-center justify-center rounded-md p-1 text-gray-500 hover:bg-gray-100"
          aria-label={show ? "Hide password" : "Show password"}
        >
          {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
        </button>
      </div>
    </div>
  );
}
