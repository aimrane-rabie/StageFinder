import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from "lucide-react";

const VARIANTS = {
  error: {
    wrapper: "border-rose-200 bg-rose-50 text-rose-800",
    icon: AlertCircle,
    iconClass: "text-rose-500",
  },
  success: {
    wrapper: "border-emerald-200 bg-emerald-50 text-emerald-800",
    icon: CheckCircle2,
    iconClass: "text-emerald-500",
  },
  warning: {
    wrapper: "border-amber-200 bg-amber-50 text-amber-800",
    icon: TriangleAlert,
    iconClass: "text-amber-500",
  },
  info: {
    wrapper: "border-blue-200 bg-blue-50 text-blue-800",
    icon: Info,
    iconClass: "text-blue-500",
  },
};

export const Alert = ({ type = "info", title, children, onDismiss, className = "" }) => {
  const variant = VARIANTS[type] || VARIANTS.info;
  const Icon = variant.icon;

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-xl border px-4 py-3 ${variant.wrapper} ${className}`}
    >
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${variant.iconClass}`} aria-hidden="true" />
      <div className="flex-1 text-sm">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div className={title ? "mt-0.5" : ""}>{children}</div> : null}
      </div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          className="rounded p-0.5 opacity-60 transition hover:opacity-100"
          aria-label="Dismiss message"
        >
          <X className="h-4 w-4" />
        </button>
      ) : null}
    </div>
  );
};
