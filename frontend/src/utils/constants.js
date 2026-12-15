export const APPLICATION_STATUSES = ["sent", "viewed", "interview", "accepted", "rejected"];

export const STATUS_META = {
  sent: {
    label: "Sent",
    badge: "bg-slate-100 text-slate-700 ring-slate-200",
    dot: "bg-slate-400",
    color: "#94a3b8",
  },
  viewed: {
    label: "Viewed",
    badge: "bg-blue-50 text-blue-700 ring-blue-200",
    dot: "bg-blue-500",
    color: "#3b82f6",
  },
  interview: {
    label: "Interview",
    badge: "bg-amber-50 text-amber-700 ring-amber-200",
    dot: "bg-amber-500",
    color: "#f59e0b",
  },
  accepted: {
    label: "Accepted",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
    color: "#10b981",
  },
  rejected: {
    label: "Rejected",
    badge: "bg-rose-50 text-rose-700 ring-rose-200",
    dot: "bg-rose-500",
    color: "#f43f5e",
  },
};

export const getStatusMeta = (status) =>
  STATUS_META[status] || {
    label: status,
    badge: "bg-slate-100 text-slate-700 ring-slate-200",
    dot: "bg-slate-400",
    color: "#94a3b8",
  };
