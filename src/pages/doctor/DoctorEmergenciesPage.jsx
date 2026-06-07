import { useEffect, useState } from "react";
import { api } from "../../api/client";
import Badge from "../../components/ui/Badge";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";

export default function DoctorEmergenciesPage() {
  const [emergencies, setEmergencies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/api/triage/doctor/emergencies/")
      .then((d) => setEmergencies(d.results || d))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner center />;

  return (
    <div className="page">
      <div className="emergency-banner">
        <div>
          <h3>🚨 Emergency Cases Dashboard</h3>
          <p>All emergency cases reported by patients across the platform</p>
        </div>
        <span className="badge badge-danger" style={{ fontSize: 14, padding: "6px 14px" }}>
          {emergencies.filter((e) => e.status === "pending").length} Pending
        </span>
      </div>

      {emergencies.length === 0 ? (
        <EmptyState icon="✅" title="No emergencies" message="No emergency cases have been reported." />
      ) : (
        <div className="card">
          <div className="emerg-list">
            {emergencies.map((e) => (
              <div key={e.id} className="emerg-item">
                <div className={`emerg-dot dot-${e.status}`} />
                <div className="emerg-body">
                  <p className="emerg-desc">{e.description}</p>
                  <p className="emerg-loc">📍 {e.location_text}</p>
                  {e.assigned_facility && (
                    <p className="emerg-facility">🏥 {e.assigned_facility.name}</p>
                  )}
                  <p className="emerg-date">{new Date(e.created_at).toLocaleString("en-KE")}</p>
                </div>
                <Badge value={e.status} label={e.status_display} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
