import { Volume2 } from "lucide-react";
export default function ListenToInstructionsButton() {
  return (
    <div className="mt-6 sm:mt-8 flex justify-center">
      <button
        type="button"
        className="
              inline-flex items-center gap-2
              rounded-xl border border-gray-300
              bg-white hover:bg-gray-50
              px-4 sm:px-5 py-2.5
              shadow-sm
              text-sm sm:text-lg font-semibold text-gray-900
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
              transition
            "
        aria-label="Listen to instructions"
      >
        <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
        <span>Listen to Instructions</span>
      </button>
    </div>
  );
}
