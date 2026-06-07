import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Alert from "../../components/ui/Alert";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      // Role-based redirect
      if (user.role === "doctor") {
        navigate("/doctor/dashboard");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setError(err?.detail || err?.non_field_errors?.[0] || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <div className="auth-logo">A</div>
        <h1>AfyaGuide</h1>
        <p>Intelligent Healthcare Support</p>
      </div>

      <div className="auth-card">
        <div className="auth-card-header">
          <h2>Welcome back</h2>
          <p>Sign in to your account to continue</p>
        </div>

        <form onSubmit={submit} className="auth-form">
          <Alert type="error" message={error} />
          <Input label="Email address" name="email" type="email" placeholder="you@example.com" value={form.email} onChange={handle} required autoFocus />
          <Input label="Password" name="password" type="password" placeholder="••••••••" value={form.password} onChange={handle} required />
          <Button type="submit" fullWidth loading={loading}>Sign in</Button>
        </form>

        <p className="auth-footer-text">
          New patient?{" "}
          <Link to="/register" className="auth-link">Create account</Link>
        </p>
        <p className="auth-footer-text" style={{ marginTop: 8 }}>
          Are you a doctor?{" "}
          <Link to="/register/doctor" className="auth-link">Register as a doctor →</Link>
        </p>
      </div>
    </div>
  );
}
