import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../api/client";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Alert from "../../components/ui/Alert";

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    first_name: user?.first_name || "",
    last_name: user?.last_name || "",
    phone: user?.phone || "",
    date_of_birth: user?.date_of_birth || "",
    gender: user?.gender || "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    setLoading(true);
    try {
      const updated = await api.patch("/api/auth/profile/", form);
      updateUser(updated);
      setSuccess("Profile updated successfully!");
    } catch (err) {
      setError(err?.detail || "Update failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="profile-layout">
        {/* Avatar card */}
        <div className="card profile-avatar-card">
          <div className="profile-avatar">
            {user?.first_name?.[0] || "U"}
          </div>
          <p className="profile-name">{user?.full_name || user?.username}</p>
          <p className="profile-email">{user?.email}</p>
          <span className="profile-role-badge">{user?.role === "admin" ? "👨‍⚕️ Admin" : "🏥 Patient"}</span>
          <p className="profile-joined">Member since {new Date(user?.created_at).toLocaleDateString("en-KE", { month: "long", year: "numeric" })}</p>
        </div>

        {/* Edit form */}
        <div className="card profile-form-card">
          <div className="card-header">
            <h3 className="card-title">Edit Profile</h3>
          </div>

          <form onSubmit={submit}>
            <Alert type="success" message={success} />
            <Alert type="error" message={error} />

            <div className="form-row">
              <Input label="First name" name="first_name" value={form.first_name} onChange={handle} />
              <Input label="Last name" name="last_name" value={form.last_name} onChange={handle} />
            </div>

            <Input label="Phone number" name="phone" type="tel" placeholder="+254 700 000 000" value={form.phone} onChange={handle} />

            <div className="form-row">
              <div className="form-field">
                <label className="form-label">Date of birth</label>
                <input type="date" name="date_of_birth" className="form-input" value={form.date_of_birth} onChange={handle} />
              </div>
              <div className="form-field">
                <label className="form-label">Gender</label>
                <select name="gender" className="form-input" value={form.gender} onChange={handle}>
                  <option value="">Prefer not to say</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <Button type="submit" loading={loading}>Save Changes</Button>
          </form>
        </div>
      </div>
    </div>
  );
}
