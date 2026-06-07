export default function Input({ label, error, hint, icon, ...props }) {
  return (
    <div className="form-field">
      {label && <label className="form-label">{label}</label>}
      <div className="input-wrap">
        {icon && <span className="input-icon">{icon}</span>}
        <input className={`form-input ${icon ? "has-icon" : ""} ${error ? "input-error" : ""}`} {...props} />
      </div>
      {error && <p className="field-error">{error}</p>}
      {hint && !error && <p className="field-hint">{hint}</p>}
    </div>
  );
}
