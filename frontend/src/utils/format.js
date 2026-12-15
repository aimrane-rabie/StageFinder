const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const dateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const relativeFormatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

export const formatDate = (value) => (value ? dateFormatter.format(new Date(value)) : "—");

export const formatFileSize = (bytes = 0) => {
  const size = Number(bytes);

  if (!Number.isFinite(size) || size <= 0) {
    return "0 KB";
  }

  const units = ["B", "KB", "MB", "GB"];
  const exponent = Math.min(Math.floor(Math.log(size) / Math.log(1024)), units.length - 1);
  const value = size / 1024 ** exponent;

  return `${value >= 10 || exponent === 0 ? Math.round(value) : value.toFixed(1)} ${units[exponent]}`;
};

export const formatDateTime = (value) =>
  value ? dateTimeFormatter.format(new Date(value)) : "—";

export const formatRelativeTime = (value) => {
  if (!value) {
    return "";
  }

  const difference = new Date(value).getTime() - Date.now();
  const minutes = Math.round(difference / 60000);

  if (Math.abs(minutes) < 1) {
    return "Just now";
  }

  if (Math.abs(minutes) < 60) {
    return relativeFormatter.format(minutes, "minute");
  }

  const hours = Math.round(minutes / 60);

  if (Math.abs(hours) < 24) {
    return relativeFormatter.format(hours, "hour");
  }

  const days = Math.round(hours / 24);

  if (Math.abs(days) < 30) {
    return relativeFormatter.format(days, "day");
  }

  return formatDate(value);
};

export const getInitials = (value = "") => {
  const parts = String(value).trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return "SF";
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const getDisplayName = (user) => user?.companyName || user?.name || "User";

export const truncate = (value = "", length = 120) =>
  value.length > length ? `${value.slice(0, length).trim()}…` : value;
