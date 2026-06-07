export default function Button({
  children, variant = "primary", size = "md",
  loading = false, disabled = false, fullWidth = false,
  onClick, type = "button", className = "",
}) {
  const base = "btn";
  const variants = { primary: "btn-primary", secondary: "btn-secondary", danger: "btn-danger", ghost: "btn-ghost", teal: "btn-teal" };
  const sizes = { sm: "btn-sm", md: "", lg: "btn-lg" };
  const cls = [base, variants[variant], sizes[size], fullWidth ? "btn-full" : "", className].filter(Boolean).join(" ");

  return (
    <button type={type} className={cls} disabled={disabled || loading} onClick={onClick}>
      {loading ? <span className="btn-spinner" /> : null}
      {children}
    </button>
  );
}
