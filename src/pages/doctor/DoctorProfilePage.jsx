import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../api/client";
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

export default function DoctorProfilePage() {
  const { user, updateUser } = useAuth();
  const profile = user?.doctor_profile;

  const [form, setForm] = useState({
    first_name: user?.first_name || "",
    last_name: user?.last_name || "",
    phone: user?.phone || "",
  });
  const [docForm, setDocForm] = useState({
    specialization: profile?.specialization || "general",
    facility: profile?.facility || "",
    years_experience: profile?.years_experience || 0,
    bio: profile?.bio || "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    setLoading(true);
    try {
      const [updatedUser] = await Promise.all([
        api.patch("/api/auth/profile/", form),
        api.patch("/api/auth/doctors/profile/", docForm),
      ]);
      updateUser(updatedUser);
      setSuccess("Profile updated successfully!");
    } catch (err) {
      setError(err?.detail || "Update failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="profile-layout">
        {/* Avatar card */}
        <div className="card profile-avatar-card">
          <div className="profile-avatar" style={{ background: "linear-gradient(135deg, #0d9488, #059669)" }}>
            {user?.first_name?.[0] || "D"}
          </div>
          <p className="profile-name">Dr. {user?.full_name}</p>
          <p className="profile-email">{user?.email}</p>
          <span className="profile-role-badge" style={{ background: "var(--teal-light)", color: "var(--teal)" }}>
            👨‍⚕️ {profile?.specialization_display || "Doctor"}
          </span>
          <div style={{ marginTop: 12 }}>
            {profile?.is_verified ? (
              <span className="badge badge-success">✓ Verified</span>
            ) : (
              <span className="badge badge-warning">⚠ Pending Verification</span>
            )}
          </div>
          {profile?.license_number && (
            <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 8 }}>
              License: {profile.license_number}
            </p>
          )}
          {profile?.years_experience > 0 && (
            <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
              {profile.years_experience} years experience
            </p>
          )}
        </div>

        {/* Edit form */}
        <div className="card profile-form-card">
          <div className="card-header">
            <h3 className="card-title">Edit Profile</h3>
          </div>
          <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Alert type="success" message={success} />
            <Alert type="error" message={error} />

            <p style={{ fontSize: 13, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: ".04em" }}>
              Personal Information
            </p>
            <div className="form-row">
              <Input label="First name" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
              <Input label="Last name" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
            </div>
            <Input label="Phone" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />

            <p style={{ fontSize: 13, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: ".04em", marginTop: 8 }}>
              Professional Information
            </p>
            <div className="form-field">
              <label className="form-label">Specialization</label>
              <select className="form-input" value={docForm.specialization} onChange={(e) => setDocForm({ ...docForm, specialization: e.target.value })}>
                {SPECIALIZATIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <Input label="Facility / Hospital" value={docForm.facility} onChange={(e) => setDocForm({ ...docForm, facility: e.target.value })} />
            <Input label="Years of Experience" type="number" min="0" value={docForm.years_experience} onChange={(e) => setDocForm({ ...docForm, years_experience: e.target.value })} />
            <div className="form-field">
              <label className="form-label">Bio</label>
              <textarea className="form-input form-textarea" rows={4} value={docForm.bio} onChange={(e) => setDocForm({ ...docForm, bio: e.target.value })} />
            </div>

            <Button type="submit" loading={loading}>Save Changes</Button>
          </form>
        </div>
      </div>
    </div>
  );
}
