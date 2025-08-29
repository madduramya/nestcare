"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
export function StepNav({
  backHref,
  nextHref,
  nextLabel = "Next Step",
  primary = true,
}: {
  backHref?: string;
  nextHref?: string;
  nextLabel?: string;
  primary?: boolean;
}) {
  const router = useRouter();
  return (
    <div className="flex items-center gap-3">
      {backHref && (
        <Link
          href={backHref}
          className="inline-flex bg-white items-center rounded-lg border px-4 py-2 text-sm hover:bg-gray-50"
        >
          ← Back
        </Link>
      )}
      {nextHref && (
        <button
          onClick={() => router.push(nextHref)}
          className={
            primary
              ? "inline-flex items-center rounded-lg bg-neutral-900 px-4 py-2 text-sm text-white hover:bg-black"
              : "inline-flex items-center rounded-lg border px-4 py-2 text-sm hover:bg-gray-50"
          }
        >
          {nextLabel} →
        </button>
      )}
    </div>
  );
}
