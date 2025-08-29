// src/components/HeroSection.tsx

import { Volume2 } from "lucide-react";
import ListenToInstructionsButton from "./listenToInstructionsButton";
export default function HeroSection() {
  return (
    <section
      className="
        w-full
        px-4 sm:px-6 lg:px-8
        py-10 sm:py-14 md:py-16
      "
      aria-labelledby="signin-heading"
    >
      <div className="max-w-5xl mx-auto text-center">
        <h1
          id="signin-heading"
          className="
            text-4xl sm:text-4xl md:text-5xl
            tracking-tight text-gray-900
          "
        >
          Choose Your Sign-In Method
        </h1>

        <p
          className="mt-4 sm:mt-5 md:mt-6 text-gray-600
                      text-base sm:text-lg md:text-xl leading-relaxed"
        >
          We provide two different ways to sign in, designed for different needs
          and
        </p>
        <p className="text-gray-600 text-base sm:text-lg md:text-xl leading-relaxed">
          preferences.
        </p>
        <div>
          <ListenToInstructionsButton />
        </div>
      </div>
    </section>
  );
}
