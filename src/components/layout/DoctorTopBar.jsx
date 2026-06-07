import { useAuth } from "../../context/AuthContext";
import { useLocation } from "react-router-dom";

const TITLES = {
  "/doctor/dashboard": "Doctor Overview",
  "/doctor/dashboard/patients": "All Patients",
  "/doctor/dashboard/my-patients": "My Patients",
  "/doctor/dashboard/appointments": "Appointments",
  "/doctor/dashboard/emergencies": "Emergencies",
  "/doctor/dashboard/profile": "My Profile",
};

export default function DoctorTopBar({ onMenuClick }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const title = TITLES[pathname] || "Doctor Dashboard";
  const profile = user?.doctor_profile;

  return (
    <header className="topbar topbar-doctor">
      <div className="topbar-left">
        <button className="menu-btn" onClick={onMenuClick}>☰</button>
        <div>
          <h1 className="topbar-title">{title}</h1>
          <p className="topbar-date">
            {profile?.specialization_display || "Doctor"} ·{" "}
            {profile?.is_verified
              ? <span style={{ color: "var(--success)" }}>✓ Verified</span>
              : <span style={{ color: "var(--warning)" }}>⚠ Pending verification</span>}
          </p>
        </div>
      </div>
      <div className="topbar-right">
        <div className="topbar-user">
          <div className="user-avatar-sm" style={{ background: "var(--teal)" }}>
            {user?.first_name?.[0] || "D"}
          </div>
          <span className="topbar-username">Dr. {user?.first_name}</span>
        </div>
      </div>
    </header>
  );
}
