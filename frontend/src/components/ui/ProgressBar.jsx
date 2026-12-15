export const ProgressBar = ({ value = 0, className = "", showLabel = false }) => {
  const percentage = Math.max(0, Math.min(Number(value) || 0, 100));
  const color =
    percentage >= 70 ? "bg-emerald-500" : percentage >= 40 ? "bg-amber-500" : "bg-rose-400";

  return (
    <div className={className}>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all ${color}`}
          style={{ width: `${percentage}%` }}
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
      {showLabel ? (
        <p className="mt-1 text-xs font-medium text-slate-500">{percentage}% match</p>
      ) : null}
    </div>
  );
};
