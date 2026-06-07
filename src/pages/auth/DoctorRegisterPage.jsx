import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Alert from "../../components/ui/Alert";

const SPECIALIZATIONS = [
  ["general", "General Practitioner"],
  ["pediatrics", "Pediatrics"],
  ["cardiology", "Cardiology"],
  ["orthopedics", "Orthopedics"],
  ["gynecology", "Gynecology & Obstetrics"],
  ["dermatology", "Dermatology"],
  ["neurology", "Neurology"],
  ["psychiatry", "Psychiatry"],
  ["surgery", "General Surgery"],
  ["emergency", "Emergency Medicine"],
  ["other", "Other"],
];

export default function DoctorRegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    first_name: "", last_name: "", email: "", username: "",
    password: "", password2: "",
    specialization: "general", license_number: "",
    facility: "", years_experience: "", bio: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const fe = (k) => (Array.isArray(errors[k]) ? errors[k][0] : errors[k]);

  const nextStep = (e) => {
    e.preventDefault();
    if (!form.first_name || !form.last_name || !form.email || !form.username) return;
    if (form.password !== form.password2) {
      setErrors({ password2: "Passwords do not match." });
      return;
    }
    setErrors({});
    setStep(2);
  };

  const submit = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      // Call doctor register endpoint directly
      const { api } = await import("../../api/client");
      const data = await api.post("/api/auth/register/doctor/", {
        ...form,
        years_experience: parseInt(form.years_experience) || 0,
      });
      // Manually save tokens + user (same as AuthContext register)
      api.saveTokens(data.access, data.refresh);
      localStorage.setItem("user", JSON.stringify(data.user));
      window.location.href = "/doctor/dashboard";
    } catch (err) {
      if (typeof err === "object") setErrors(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <div className="auth-logo" style={{ background: "rgba(255,255,255,.2)" }}>👨‍⚕️</div>
        <h1>AfyaGuide</h1>
        <p>Doctor Registration Portal</p>
      </div>

      <div className="auth-card" style={{ maxWidth: 500 }}>
        {/* Step indicator */}
        <div className="step-indicator">
          <div className={`step ${step >= 1 ? "step-active" : ""}`}>1 Account</div>
          <div className="step-line" />
          <div className={`step ${step >= 2 ? "step-active" : ""}`}>2 Professional</div>
        </div>

        <div className="auth-card-header">
          <h2>{step === 1 ? "Create your account" : "Professional details"}</h2>
          <p>{step === 1 ? "Enter your login credentials" : "Your medical credentials for verification"}</p>
        </div>

        {step === 1 ? (
          <form onSubmit={nextStep} className="auth-form">
            {errors.non_field_errors && <Alert type="error" message={errors.non_field_errors[0]} />}
            <div className="form-row">
              <Input label="First name" name="first_name" value={form.first_name} onChange={handle} error={fe("first_name")} required />
              <Input label="Last name" name="last_name" value={form.last_name} onChange={handle} error={fe("last_name")} required />
            </div>
            <Input label="Email address" name="email" type="email" value={form.email} onChange={handle} error={fe("email")} required />
            <Input label="Username" name="username" value={form.username} onChange={handle} error={fe("username")} required />
            <Input label="Password" name="password" type="password" value={form.password} onChange={handle} error={fe("password")} required />
            <Input label="Confirm password" name="password2" type="password" value={form.password2} onChange={handle} error={fe("password2")} required />
            <Button type="submit" fullWidth>Continue →</Button>
          </form>
        ) : (
          <form onSubmit={submit} className="auth-form">
            <Alert type="info" message="Your account will be active immediately. Admin verification unlocks additional privileges." />
            {errors.non_field_errors && <Alert type="error" message={errors.non_field_errors[0]} />}

            <div className="form-field">
              <label className="form-label">Specialization *</label>
              <select name="specialization" className="form-input" value={form.specialization} onChange={handle} required>
                {SPECIALIZATIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>

            <Input label="Medical License Number *" name="license_number" placeholder="e.g. KMC/12345" value={form.license_number} onChange={handle} error={fe("license_number")} required />
            <Input label="Current Facility / Hospital" name="facility" placeholder="e.g. Kenyatta National Hospital" value={form.facility} onChange={handle} />
            <Input label="Years of Experience" name="years_experience" type="number" min="0" max="50" value={form.years_experience} onChange={handle} />

            <div className="form-field">
              <label className="form-label">Short Bio (optional)</label>
              <textarea name="bio" className="form-input form-textarea" rows={3} placeholder="Brief professional background…" value={form.bio} onChange={handle} />
            </div>

            <div className="form-row">
              <Button variant="ghost" onClick={() => setStep(1)}>← Back</Button>
              <Button type="submit" loading={loading}>Create Doctor Account</Button>
            </div>
          </form>
        )}

        <p className="auth-footer-text">
          Patient instead?{" "}
          <Link to="/register" className="auth-link">Register here</Link>
          {" · "}
          <Link to="/login" className="auth-link">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
