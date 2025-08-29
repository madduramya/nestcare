import LogoSection from "./logoSection";
import SpeechToggle from "./speechToggle";
import HelpButton from "./helpButton";

export default function Navbar() {
  return (
    <header className="flex justify-between items-center px-6 py-4">
      <LogoSection />
      <div className="flex gap-2">
        <SpeechToggle />
        <HelpButton />
      </div>
    </header>
  );
}
