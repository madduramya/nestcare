// "use client";
import { UsersRound, Accessibility, ChevronRight } from "lucide-react";
import NextLink from "next/link";
type Bullet = { text: string; color: "green" | "purple" };

export type OptionCardProps = {
  title: string;
  subtitle: string;
  icon: "users" | "access";
  bullets: Bullet[];
  bestFor: string;
  buttonlabel: string;
  //   onClick?: () => void;
  href?: string;
  tone?: "neutral" | "purple";
};

export default function OptionCard({
  title,
  subtitle,
  icon,
  bullets,
  bestFor,
  buttonlabel,
  href,
}: //extracting all props from OptionCardProps
OptionCardProps) {
  return (
    <article
      className="
        relative w-full rounded-2xl border border-slate-300/70 bg-white
        shadow-[0_4px_20px_rgba(0,0,0,0.06)] px-6 sm:px-8 py-6 sm:py-8
        hover:shadow-[0_8px_28px_rgba(0,0,0,0.10)] transition-shadow
      "
      aria-label={title}
    >
      <div
        className={`
          absolute right-4 top-4 grid place-items-center rounded-full
         bg-violet-100 w-10 h-10 shadow-inner
        `}
      >
        {icon === "users" ? (
          <UsersRound size={20} className="text-violet-600" />
        ) : (
          <Accessibility size={20} className="text-violet-600" />
        )}
      </div>

      <h3 className="text-2xl sm:text-3xl font-semibold text-slate-900">
        {title}
      </h3>
      <p className="mt-2 text-slate-500 text-lg">{subtitle}</p>

      <ul className="mt-6 space-y-4">
        {bullets.map((b, i) => (
          <li key={i} className="flex items-start gap-3">
            <span
              className={`mt-2 inline-block h-2.5 w-2.5 rounded-full ${
                b.color === "green" ? "bg-emerald-500" : "bg-violet-500"
              }`}
            />
            <span className="text-slate-800 font-medium">{b.text}</span>
          </li>
        ))}
      </ul>

      <div
        className={`
          mt-6 rounded-xl px-4 py-4 text-[15px] leading-6
          text-violet-600
        `}
      >
        <span className="font-semibold text-violet-600">Best for:</span>{" "}
        <span className="text-slate-700">{bestFor}</span>
      </div>

      {href ? (
        <NextLink
          href={href}
          className="mt-6 block w-full rounded-xl bg-slate-950 text-white px-5 py-4 text-base sm:text-lg font-semibold shadow hover:brightness-110 active:brightness-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-400 text-center"
        >
          <span className="inline-flex items-center justify-center gap-3">
            {buttonlabel} <ChevronRight className="size-4" />
          </span>
        </NextLink>
      ) : (
        <button className="mt-6 w-full rounded-xl bg-slate-950 text-white px-5 py-4 text-base sm:text-lg font-semibold shadow">
          <span className="inline-flex items-center justify-center gap-3">
            {buttonlabel} <ChevronRight className="size-4" />
          </span>
        </button>
      )}
    </article>
  );
}
