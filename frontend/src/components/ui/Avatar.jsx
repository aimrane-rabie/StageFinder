import { getInitials } from "../../utils/format.js";

const COLORS = [
  "bg-brand-100 text-brand-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-blue-100 text-blue-700",
  "bg-violet-100 text-violet-700",
];

const SIZES = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-lg",
};

export const Avatar = ({ name, size = "md", className = "" }) => {
  const value = String(name || "");
  const colorIndex = [...value].reduce((total, character) => total + character.charCodeAt(0), 0);
  const color = COLORS[colorIndex % COLORS.length];

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${color} ${SIZES[size]} ${className}`}
      aria-hidden="true"
    >
      {getInitials(value)}
    </span>
  );
};
