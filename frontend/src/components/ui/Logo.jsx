import { Link } from "react-router-dom";
import { BriefcaseBusiness } from "lucide-react";

export const Logo = ({ to = "/", compact = false }) => (
  <Link to={to} className="inline-flex items-center gap-2.5" aria-label="StageFinder home">
    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm">
      <BriefcaseBusiness className="h-5 w-5" aria-hidden="true" />
    </span>
    {compact ? null : (
      <span className="text-lg font-bold tracking-tight text-slate-900">
        Stage<span className="text-brand-600">Finder</span>
      </span>
    )}
  </Link>
);
