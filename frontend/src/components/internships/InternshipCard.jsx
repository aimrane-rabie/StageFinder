import { Link } from "react-router-dom";
import { ArrowRight, Building2, Clock3, MapPin } from "lucide-react";
import { Badge } from "../ui/Badge.jsx";
import { SkillTags } from "../ui/SkillTags.jsx";
import { ProgressBar } from "../ui/ProgressBar.jsx";
import { formatDate, truncate } from "../../utils/format.js";

export const InternshipCard = ({ internship, matchPercentage, actionLabel = "View details" }) => {
  if (!internship) {
    return null;
  }

  const companyName = internship.company?.companyName || internship.company?.name || "Company";

  return (
    <article className="card flex h-full flex-col p-5 transition hover:border-brand-200 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="truncate">{companyName}</span>
          </p>
          <h3 className="mt-1.5 text-base font-semibold leading-snug text-slate-900">
            <Link to={`/internships/${internship.id}`} className="hover:text-brand-700">
              {internship.title}
            </Link>
          </h3>
        </div>
        <Badge variant={internship.status === "open" ? "success" : "neutral"}>
          {internship.status === "open" ? "Open" : "Closed"}
        </Badge>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          {internship.city}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
          {internship.duration}
        </span>
      </div>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">
        {truncate(internship.description, 150)}
      </p>
      <div className="mt-4">
        <SkillTags skills={internship.requiredSkills} limit={4} />
      </div>
      {typeof matchPercentage === "number" ? (
        <div className="mt-4 rounded-lg bg-slate-50 p-3">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600">
            <span>Skill and location match</span>
            <span className="font-semibold text-slate-900">{matchPercentage}%</span>
          </div>
          <ProgressBar value={matchPercentage} className="mt-2" />
        </div>
      ) : null}
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-xs text-slate-400">Posted {formatDate(internship.createdAt)}</span>
        <Link
          to={`/internships/${internship.id}`}
          className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
        >
          {actionLabel}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
};
