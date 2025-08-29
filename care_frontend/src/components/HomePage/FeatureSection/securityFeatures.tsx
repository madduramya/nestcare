import FeatureItem from "./featureCard";

export default function SecurityFeatures() {
  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-12 lg:py-16">
      <div className="mx-auto max-w-5xl" style={{ border: "white" }}>
        <h2 className="text-center text-xl sm:text-2xl font-semibold text-slate-900">
          Security & Privacy Features
        </h2>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 lg:gap-14 place-items-center">
          <FeatureItem
            title="Secure Encryption"
            description="All data is encrypted and protected with industry‑standard security"
            tone="purple"
            icon="shield"
          />

          <FeatureItem
            title="Privacy First"
            description="Your personal information is never shared or stored unnecessarily"
            tone="purple"
            icon="heart"
          />

          <FeatureItem
            title="WCAG Compliant"
            description="Designed to meet accessibility standards for all users"
            tone="purple"
            icon="access"
          />
        </div>
      </div>
    </section>
  );
}
