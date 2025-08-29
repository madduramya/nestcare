import { CircleHelp } from "lucide-react";

export default function HelpButton() {
  return (
    <button
      className="
        flex items-center gap-1 
        rounded-lg border border-gray-300 
        px-3 py-1 shadow-sm bg-white hover:bg-gray-100 
        text-sm sm:text-base
        transition
      "
    >
      <CircleHelp
        size={14} // small default
        strokeWidth={1.5}
        color="#888"
        className="sm:w-[15px] sm:h-[15px]" // slightly larger on bigger screens
      />
      <span className="hidden sm:inline">Help</span>{" "}
      {/* hides text on very small screens */}
    </button>
  );
}
