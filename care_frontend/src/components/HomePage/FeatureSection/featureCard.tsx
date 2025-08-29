import { ShieldCheck, Heart, Accessibility } from "lucide-react";

//(Strongly typed) FeatureItemProps defines the properties that can be passed to the FeatureItem component.
type FeatureItemProps = {
  title: string;
  description: string;
  tone?: "green" | "blue" | "purple";
  icon?: "shield" | "heart" | "access";
};

const toneMap = {
  //array of objects defining the tone of the feature item
  //bubble styles the circular background & icon styles the icon color.
  green: {
    bubble: "bg-emerald-100",
    icon: "text-emerald-600",
  },
  blue: {
    bubble: "bg-blue-100",
    icon: "text-blue-600",
  },
  purple: {
    bubble: "bg-violet-100",
    icon: "text-violet-600",
  },
};

export default function FeatureItem({
  // Destructuring the properties from FeatureItemProps
  title,
  description,
  tone = "green", // Default tone is green
  icon = "shield",
}: FeatureItemProps) {
  const colors = toneMap[tone];
  //Icon becomes a component variable pointing to the chosen icon component.
  const Icon =
    icon === "heart" ? Heart : icon === "access" ? Accessibility : ShieldCheck;
  return (
    //flex-col stack children vertically.
    <div className="flex flex-col items-center text-center">
      <div
        className={`grid place-items-center w-15 h-15 rounded-full ${colors.bubble} shadow-inner`}
        aria-hidden="true"
      >
        <Icon className={`size-6 ${colors.icon}`} strokeWidth={2.2} />
      </div>

      <h4 className="mt-5 text-xl sm:text-xl text-slate-900">{title}</h4>

      <p className="mt-3 max-w-sm text-slate-500 leading-relaxed">
        {description}
      </p>
    </div>
  );
}
