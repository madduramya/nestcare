"use client";
import { usePathname } from "next/navigation";
const PROGRESS: Record<string, number> = {
  "/accessible": 0,
  "/accessible/email": 33,
  "/accessible/password": 66,
  "/accessible/confirm": 100,
};
export default function ProgressBar() {
  const pathname = usePathname();
  const pct = PROGRESS[pathname] ?? 0;
  return (
    <div className="px-6 pt-6">
      <label className="block text-sm font-medium mb-2">Progress</label>
      <div className="h-2 w-full rounded-full bg-gray-200">
        <div
          className="h-2 rounded-full bg-black transition-[width] duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="mt-1 text-right text-xs text-gray-600">{pct}%</div>
    </div>
  );
}
