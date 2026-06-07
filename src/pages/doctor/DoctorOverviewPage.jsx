import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../api/client";
import StatCard from "../../components/ui/StatCard";
import Badge from "../../components/ui/Badge";
import Spinner from "../../components/ui/Spinner";

export default function DoctorOverviewPage() {
  const { user } = useAuth();
  const [cases, setCases] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [emergencies, setEmergencies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/api/triage/doctor/cases/"),
      api.get("/api/triage/doctor/appointments/"),
      api.get("/api/triage/doctor/emergencies/"),
    ])
      .then(([c, a, e]) => {
        setCases(c.results || c);
        setAppointments(a.results || a);
        setEmergencies(e.results || e);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner center />;

  const open = cases.filter((c) => c.status === "open").length;
  const critical = cases.filter((c) => c.urgency === "critical" || c.urgency === "high").length;
  const myAppts = appointments.filter((a) => a.assigned_doctor_name?.includes(user?.first_name)).length;
  const pendingEmerg = emergencies.filter((e) => e.status === "pending").length;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="page">
      <div className="welcome-banner" style={{ background: "linear-gradient(135deg, #0d9488, #059669)" }}>
        <div>
          <h2 className="welcome-title">{greeting}, Dr. {user?.first_name} 👨‍⚕️</h2>
          <p className="welcome-sub">
            {user?.doctor_profile?.is_verified
              ? "Your account is verified. Here's today's summary."
              : "⚠️ Your account is pending admin verification."}
          </p>
        </div>
        <Link to="/doctor/dashboard/patients" className="btn btn-primary">
          View All Cases
        </Link>
      </div>

      <div className="stats-grid">
        <StatCard title="Total Cases" value={cases.length} icon="📋" color="blue" />
        <StatCard title="Open Cases" value={open} icon="🩺" color="teal" />
        <StatCard title="Critical / High" value={critical} icon="⚠️" color="red" />
        <StatCard title="Pending Emergencies" value={pendingEmerg} icon="🚨" color="purple" />
      </div>

      <div className="two-col">
        {/* Recent cases */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">🆕 Recent Triage Cases</h3>
            <Link to="/doctor/dashboard/patients" className="card-link">View all →</Link>
          </div>
          <div className="recent-list">
            {cases.slice(0, 5).map((c) => (
              <div key={c.id} className="recent-item">
                <div>
                  <p className="recent-main">{c.patient_name}</p>
                  <p className="recent-sub">{c.symptoms_text.slice(0, 55)}…</p>
                  <p className="recent-sub">{new Date(c.created_at).toLocaleDateString()}</p>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "flex-end" }}>
                  <Badge value={c.urgency} label={c.urgency_display} />
                  <Badge value={c.status} label={c.status_display} />
                </div>
              </div>
            ))}
            {cases.length === 0 && <p className="empty-inline">No cases yet.</p>}
          </div>
        </div>

        {/* Upcoming appointments */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">📅 Upcoming Appointments</h3>
            <Link to="/doctor/dashboard/appointments" className="card-link">View all →</Link>
          </div>
          <div className="recent-list">
            {appointments.slice(0, 5).map((a) => (
              <div key={a.id} className="recent-item">
                <div>
                  <p className="recent-main">{a.facility?.name}</p>
                  <p className="recent-sub">{new Date(a.appointment_date).toLocaleString("en-KE")}</p>
                  <p className="recent-sub">{a.reason?.slice(0, 50)}</p>
                </div>
                <Badge value={a.status} label={a.status_display} />
              </div>
            ))}
            {appointments.length === 0 && <p className="empty-inline">No appointments.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
