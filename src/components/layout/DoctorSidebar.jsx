import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const NAV = [
  { to: "/doctor/dashboard", label: "Overview", icon: "⊞", end: true },
  { to: "/doctor/dashboard/patients", label: "All Patients", icon: "👥" },
  { to: "/doctor/dashboard/my-patients", label: "My Patients", icon: "🩺" },
  { to: "/doctor/dashboard/appointments", label: "Appointments", icon: "📅" },
  { to: "/doctor/dashboard/emergencies", label: "Emergencies", icon: "🚨" },
  { to: "/doctor/dashboard/profile", label: "My Profile", icon: "👨‍⚕️" },
];

export default function DoctorSidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const profile = user?.doctor_profile;

  return (
    <aside className={`sidebar sidebar-doctor ${open ? "sidebar-open" : ""}`}>
      <div className="sidebar-logo">
        <div className="logo-mark" style={{ background: "linear-gradient(135deg, #0d9488, #059669)" }}>
          👨‍⚕️
        </div>
        <div>
          <p className="logo-name">AfyaGuide</p>
          <p className="logo-tagline">Doctor Portal</p>
        </div>
      </div>

      <nav className="sidebar-nav">
        <p className="nav-section-label">Doctor Dashboard</p>
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `nav-item ${isActive ? "nav-item-active nav-item-doctor" : ""}`}
            onClick={onClose}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="user-avatar-sm" style={{ background: "var(--teal)" }}>
            {user?.first_name?.[0] || "D"}
          </div>
          <div className="user-meta">
            <p className="user-name-sm">Dr. {user?.full_name || user?.email}</p>
            <p className="user-role">
              {profile?.specialization_display || "Doctor"}
              {profile?.is_verified ? " ✓" : " (pending)"}
            </p>
          </div>
        </div>
        <button className="logout-btn" onClick={logout}>⎋ Sign out</button>
      </div>
    </aside>
  );
}
