const COLORS = {
  low: "badge-success",
  medium: "badge-warning",
  high: "badge-danger",
  critical: "badge-critical",
  pending: "badge-neutral",
  confirmed: "badge-success",
  cancelled: "badge-danger",
  completed: "badge-primary",
  open: "badge-primary",
  in_progress: "badge-warning",
  resolved: "badge-success",
  referred: "badge-neutral",
  dispatched: "badge-warning",
  accepted: "badge-success",
  declined: "badge-danger",
};

export default function Badge({ label, value }) {
  const cls = COLORS[value] || "badge-neutral";
  return <span className={`badge ${cls}`}>{label || value}</span>;
}
