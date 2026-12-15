const VARIANTS = {
  default: "bg-slate-100 text-slate-700",
  brand: "bg-brand-50 text-brand-700",
  match: "bg-emerald-50 text-emerald-700",
  missing: "bg-rose-50 text-rose-600",
};

export const SkillTags = ({ skills = [], limit, variant = "default", className = "" }) => {
  if (!skills || skills.length === 0) {
    return <span className="text-xs text-slate-400">No skills listed</span>;
  }

  const visible = limit ? skills.slice(0, limit) : skills;
  const remaining = limit ? skills.length - visible.length : 0;

  return (
    <div className={`flex flex-wrap gap-1.5 ${className}`}>
      {visible.map((skill) => (
        <span
          key={skill}
          className={`rounded-md px-2 py-1 text-xs font-medium ${VARIANTS[variant]}`}
        >
          {skill}
        </span>
      ))}
      {remaining > 0 ? (
        <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-500">
          +{remaining}
        </span>
      ) : null}
    </div>
  );
};
