"use client";
import { useRouter } from "next/navigation";
import { useUI } from "../../app/(auth)/accessible/Providers";
export default function StepHeader({ title }: { title: string }) {
  const router = useRouter();
  const { speechOn, toggleSpeech, darkMode, toggleDarkMode } = useUI();

  return (
    <div className="flex items-center gap-2 p-4">
      <button
        className="rounded-lg border px-3 py-1 text-sm hover:bg-gray"
        onClick={() => router.push("/")}
      >
        ← Home
      </button>

      <button
        className="rounded-lg border px-3 py-1 text-sm "
        onClick={toggleSpeech}
        aria-pressed={speechOn}
      >
        {speechOn ? "Speech On" : "Speech Off"}
      </button>

      <button
        className="rounded-lg border px-3 py-1 text-sm"
        // darkMode ? "bg-neutral-900 text-white" : "hover:bg-gray"

        onClick={toggleDarkMode}
        aria-pressed={darkMode}
      >
        {darkMode ? "Light Mode" : "Dark Mode"}
      </button>

      <div className="ml-auto flex items-center gap-2">
        <button className="rounded-lg border px-3 py-1 text-sm bg-white">
          {title}
        </button>
        <button className="rounded-lg border px-3 py-1 text-sm">Help</button>
      </div>
    </div>
  );
}
