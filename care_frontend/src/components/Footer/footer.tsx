export default function Footer() {
  return (
    <footer
      className="
        mt-10 sm:mt-16
        w-full
        border-t border-slate-200/70
        bg-transparent
      "
      aria-label="Site footer"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-6 py-6 sm:py-4">
        {/* Copy */}
        <p className="text-center text-lg sm:text-lg text-slate-500">
          © 2024 <span className="text-lg text-slate-500">CareConnect</span>.
          Designed with accessibility and care in mind.
        </p>
        {/* Links */}
        <div
          className="
            mt-4 sm:mt-4
            mb-3 sm:mt-3
            flex flex-wrap items-center justify-center gap-x-6 gap-y-2
            text-base sm:text-lg
          "
          aria-label="Legal links"
        >
          <div className="flex flex-wrap items-center gap-10 text-slate-500">
            <div className="font-semibold text-lg"> Privacy Policy</div>
            <div className="font-semibold text-lg"> Terms of Service</div>
            <div className="font-semibold text-lg">Accessibility Statement</div>
          </div>
        </div>
      </div>
    </footer>
  );
}
