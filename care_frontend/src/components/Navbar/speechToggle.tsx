import { Volume2 } from "lucide-react";

export default function SpeechToggle() {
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
      <Volume2
        size={14} // small default
        strokeWidth={1.5}
        color="#888"
        className="sm:w-[15px] sm:h-[15px]" // slightly larger on bigger screens
      />
      <span className="hidden sm:inline">Speech On</span>{" "}
      {/* Tailwind CSS doesn’t have an xs: breakpoint by default.*/}
      {/* hides text on very small screens */}
    </button>
  );
}
//Lucide React is an open-source icon library for React.
