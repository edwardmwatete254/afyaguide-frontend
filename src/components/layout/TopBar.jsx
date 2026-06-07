import { useAuth } from "../../context/AuthContext";
import { useLocation } from "react-router-dom";

const TITLES = {
  "/dashboard": "Overview",
  "/dashboard/triage": "Triage Assessment",
  "/dashboard/appointments": "Appointments",
  "/dashboard/emergencies": "Emergencies",
  "/dashboard/referrals": "Referrals",
  "/dashboard/facilities": "Facilities",
  "/dashboard/profile": "My Profile",
};

export default function TopBar({ onMenuClick }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const title = TITLES[pathname] || "Dashboard";

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="menu-btn" onClick={onMenuClick} aria-label="Open menu">
          ☰
        </button>
        <div>
          <h1 className="topbar-title">{title}</h1>
          <p className="topbar-date">{new Date().toLocaleDateString("en-KE", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
        </div>
      </div>
      <div className="topbar-right">
        <div className="topbar-user">
          <div className="user-avatar-sm" style={{ background: "var(--primary)" }}>
            {user?.first_name?.[0] || "U"}
          </div>
          <span className="topbar-username">{user?.first_name || "User"}</span>
        </div>
      </div>
    </header>
  );
}
