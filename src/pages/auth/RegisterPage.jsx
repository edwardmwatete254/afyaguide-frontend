import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Alert from "../../components/ui/Alert";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ first_name: "", last_name: "", email: "", username: "", password: "", password2: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErrors({});
    if (form.password !== form.password2) {
      setErrors({ password2: "Passwords do not match." });
      return;
    }
    setLoading(true);
    try {
      await register(form);
      navigate("/dashboard");
    } catch (err) {
      if (typeof err === "object") setErrors(err);
    } finally {
      setLoading(false);
    }
  };

  const fe = (k) => (Array.isArray(errors[k]) ? errors[k][0] : errors[k]);

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <div className="auth-logo">A</div>
        <h1>AfyaGuide</h1>
        <p>Intelligent Healthcare Support</p>
      </div>

      <div className="auth-card">
        <div className="auth-card-header">
          <h2>Create your account</h2>
          <p>Join thousands using AfyaGuide for better health</p>
        </div>

        <form onSubmit={submit} className="auth-form">
          {errors.non_field_errors && <Alert type="error" message={errors.non_field_errors[0]} />}

          <div className="form-row">
            <Input label="First name" name="first_name" value={form.first_name} onChange={handle} error={fe("first_name")} required />
            <Input label="Last name" name="last_name" value={form.last_name} onChange={handle} error={fe("last_name")} required />
          </div>
          <Input label="Email address" name="email" type="email" value={form.email} onChange={handle} error={fe("email")} required />
          <Input label="Username" name="username" value={form.username} onChange={handle} error={fe("username")} required />
          <Input label="Password" name="password" type="password" value={form.password} onChange={handle} error={fe("password")} required />
          <Input label="Confirm password" name="password2" type="password" value={form.password2} onChange={handle} error={fe("password2")} required />

          <Button type="submit" fullWidth loading={loading}>
            Create account
          </Button>
        </form>

        <p className="auth-footer-text">
          Already have an account?{" "}
          <Link to="/login" className="auth-link">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
