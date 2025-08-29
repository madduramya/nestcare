"use client";

import OptionCard from "./optionCard";

export default function SignInOptions() {
  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
      <div className="mx-auto max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
        <OptionCard
          title="Family Member Sign-In"
          subtitle="Quick and simple login for caregivers and family members"
          icon="users"
          bullets={[
            { text: "Fast, traditional login form", color: "green" },
            {
              text: "Familiar interface for tech-comfortable users",
              color: "green",
            },
            { text: "Perfect for caregivers helping users", color: "green" },
            { text: "Responsive design for all devices", color: "green" },
          ]}
          bestFor="Family members, caregivers, or users comfortable with standard web forms"
          buttonlabel="Use Family Sign-In"
          href="/family-signin"
        />

        <OptionCard
          title="Accessible Sign-In"
          subtitle="Voice-guided, step-by-step login with accessibility features"
          icon="access"
          tone="purple"
          bullets={[
            { text: "Step-by-step voice guidance", color: "green" },
            {
              text: "Large buttons and text for easy reading",
              color: "green",
            },
            { text: "High contrast mode available", color: "green" },
            { text: "Keyboard navigation support", color: "green" },
          ]}
          bestFor="Users with visual, cognitive, or motor impairments, elderly users, or anyone needing extra guidance"
          buttonlabel="Use Accessible Sign-In"
          href="/accessible"
        />
      </div>
    </section>
  );
}
