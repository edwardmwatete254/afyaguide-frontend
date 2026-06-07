import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../api/client";
import StatCard from "../../components/ui/StatCard";
import Spinner from "../../components/ui/Spinner";
import Badge from "../../components/ui/Badge";

export default function OverviewPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState({ cases: [], appointments: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/api/triage/cases/"),
      api.get("/api/triage/appointments/"),
      api.get("/api/triage/emergencies/"),
      api.get("/api/referrals/"),
    ])
      .then(([cases, appts, emerg, refs]) => {
        setStats({
          cases: cases.count ?? cases.results?.length ?? 0,
          appointments: appts.count ?? appts.results?.length ?? 0,
          emergencies: emerg.count ?? emerg.results?.length ?? 0,
          referrals: refs.count ?? refs.results?.length ?? 0,
        });
        setRecent({
          cases: (cases.results || cases).slice(0, 3),
          appointments: (appts.results || appts).slice(0, 3),
        });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner center />;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="page">
      {/* Welcome banner */}
      <div className="welcome-banner">
        <div>
          <h2 className="welcome-title">{greeting}, {user?.first_name || "there"} 👋</h2>
          <p className="welcome-sub">Here's a summary of your health activity today.</p>
        </div>
        <Link to="/dashboard/triage" className="btn btn-primary">Start Triage</Link>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <StatCard title="Triage Cases" value={stats?.cases ?? "—"} icon="🩺" color="blue" />
        <StatCard title="Appointments" value={stats?.appointments ?? "—"} icon="📅" color="teal" />
        <StatCard title="Emergencies" value={stats?.emergencies ?? "—"} icon="🚨" color="red" />
        <StatCard title="Referrals" value={stats?.referrals ?? "—"} icon="🔀" color="purple" />
      </div>

      {/* Quick actions */}
      <div className="section-header">
        <h3>Quick Actions</h3>
      </div>
      <div className="quick-actions">
        {[
          { to: "/dashboard/triage", icon: "🩺", label: "Assess Symptoms", color: "blue" },
          { to: "/dashboard/appointments", icon: "📅", label: "Book Appointment", color: "teal" },
          { to: "/dashboard/emergencies", icon: "🚨", label: "Report Emergency", color: "red" },
          { to: "/dashboard/facilities", icon: "🏥", label: "Find Facility", color: "purple" },
        ].map((a) => (
          <Link key={a.to} to={a.to} className={`quick-action quick-action-${a.color}`}>
            <span className="qa-icon">{a.icon}</span>
            <span className="qa-label">{a.label}</span>
          </Link>
        ))}
      </div>

      {/* Recent triage */}
      <div className="two-col">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Triage Cases</h3>
            <Link to="/dashboard/triage" className="card-link">View all →</Link>
          </div>
          {recent.cases.length === 0 ? (
            <p className="empty-inline">No triage cases yet.</p>
          ) : (
            <div className="recent-list">
              {recent.cases.map((c) => (
                <div key={c.id} className="recent-item">
                  <div>
                    <p className="recent-main">{c.symptoms_text.slice(0, 60)}…</p>
                    <p className="recent-sub">{new Date(c.created_at).toLocaleDateString()}</p>
                  </div>
                  <Badge value={c.urgency} label={c.urgency_display} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent appointments */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Upcoming Appointments</h3>
            <Link to="/dashboard/appointments" className="card-link">View all →</Link>
          </div>
          {recent.appointments.length === 0 ? (
            <p className="empty-inline">No appointments yet.</p>
          ) : (
            <div className="recent-list">
              {recent.appointments.map((a) => (
                <div key={a.id} className="recent-item">
                  <div>
                    <p className="recent-main">{a.facility?.name || "Unknown facility"}</p>
                    <p className="recent-sub">{new Date(a.appointment_date).toLocaleString()}</p>
                  </div>
                  <Badge value={a.status} label={a.status_display} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
