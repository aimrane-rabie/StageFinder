import { Loader2 } from "lucide-react";

const SIZES = {
  sm: "h-4 w-4",
  md: "h-6 w-6",
  lg: "h-9 w-9",
};

export const Spinner = ({ size = "md", className = "" }) => (
  <Loader2
    className={`animate-spin text-brand-600 ${SIZES[size]} ${className}`}
    aria-hidden="true"
  />
);

export const PageLoader = ({ label = "Loading" }) => (
  <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3" role="status">
    <Spinner size="lg" />
    <p className="text-sm font-medium text-slate-500">{label}</p>
  </div>
);

export const Skeleton = ({ className = "" }) => (
  <div className={`animate-pulse rounded-lg bg-slate-200/70 ${className}`} aria-hidden="true" />
);
