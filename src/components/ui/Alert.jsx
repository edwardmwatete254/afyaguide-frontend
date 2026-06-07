export default function Alert({ type = "error", message }) {
  if (!message) return null;
  const cls = { error: "alert-error", success: "alert-success", warning: "alert-warning", info: "alert-info" };
  const icons = { error: "⚠️", success: "✅", warning: "⚠️", info: "ℹ️" };
  return (
    <div className={`alert ${cls[type]}`}>
      <span>{icons[type]}</span>
      <span>{message}</span>
    </div>
  );
}
