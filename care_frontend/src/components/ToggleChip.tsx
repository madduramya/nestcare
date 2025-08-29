"use client";

import clsx from "clsx";

type Props = {
  active: boolean;
  onClick: () => void;
  contrast?: boolean;
  children: React.ReactNode;
  className?: string;
  "aria-label"?: string;
};

export default function ToggleChip({
  active,
  onClick,
  contrast = false,
  children,
  className,
  ...a11y
}: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          onClick();
        }
      }}
      aria-pressed={active}
      className={clsx(
        "rounded-lg px-3 py-2 text-sm border outline-none focus:ring-2",
        active
          ? contrast
            ? "bg-white text-black border-white focus:ring-white/40"
            : "bg-slate-900 text-white border-slate-900 focus:ring-blue-500"
          : contrast
          ? "border-white/30 text-white hover:bg-white/10 focus:ring-white/30"
          : "border-gray-300 text-slate-700 hover:bg-gray-50 focus:ring-blue-500",
        className
      )}
      {...a11y}
    >
      {children}
    </button>
  );
}
