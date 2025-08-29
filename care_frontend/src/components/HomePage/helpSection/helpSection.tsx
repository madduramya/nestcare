import { Phone, HelpCircle } from "lucide-react";

export default function HelpSection() {
  return (
    <section className="w-full py-10 sm:py-14 lg:py-16 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white/95 shadow-sm backdrop-blur p-6 sm:p-6 lg:p-5 text-center">
        <h2 className="text-2xl sm:text-2xl lg:text-2xl text-slate-900">
          Need Help?
        </h2>
        <p className="mt-2 sm:text-lg text-slate-600">
          Our support team is available to assist you
        </p>

        {/* Actions - stacks on mobile, side-by-side from sm up */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 justify-items-center">
          <a
            // href="tel:18002273435"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1 rounded-xl border border-slate-300 bg-white px-5 py-3 text-base font-semibold text-slate-800 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            <Phone className="size-5" aria-hidden="true" />
            <span>Call Support</span>
          </a>

          <a
            // href="/faq"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1 rounded-xl border border-slate-300 bg-white px-5 py-3 text-base font-semibold text-slate-800 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            <HelpCircle className="size-5" aria-hidden="true" />
            <span>View FAQ</span>
          </a>
        </div>

        <p className="mt-6 text-sm sm:text-base text-slate-600">
          Support available Monday – Friday, 8:00 AM – 6:00 PM EST
        </p>
        <p className="text-sm sm:text-base text-slate-600">
          Phone: 1-800-CARE-HELP (1-234-567-8900)
        </p>
      </div>
    </section>
  );
}
