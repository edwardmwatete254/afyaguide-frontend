import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const NAV = [
  { to: "/dashboard", label: "Overview", icon: "⊞", end: true },
  { to: "/dashboard/triage", label: "Triage", icon: "🩺" },
  { to: "/dashboard/appointments", label: "Appointments", icon: "📅" },
  { to: "/dashboard/emergencies", label: "Emergencies", icon: "🚨" },
  { to: "/dashboard/referrals", label: "Referrals", icon: "🔀" },
  { to: "/dashboard/facilities", label: "Facilities", icon: "🏥" },
  { to: "/dashboard/profile", label: "Profile", icon: "👤" },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();

  return (
    <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-mark">A</div>
        <div>
          <p className="logo-name">AfyaGuide</p>
          <p className="logo-tagline">Healthcare Platform</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <p className="nav-section-label">Navigation</p>
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `nav-item ${isActive ? "nav-item-active" : ""}`}
            onClick={onClose}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User footer */}
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="user-avatar-sm">
            {user?.first_name?.[0] || user?.email?.[0] || "U"}
          </div>
          <div className="user-meta">
            <p className="user-name-sm">{user?.full_name || user?.email}</p>
            <p className="user-role">{user?.role || "Patient"}</p>
          </div>
        </div>
        <button className="logout-btn" onClick={logout}>⎋ Sign out</button>
      </div>
    </aside>
  );
}
