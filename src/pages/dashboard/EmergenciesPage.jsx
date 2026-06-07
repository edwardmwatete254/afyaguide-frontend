import { useState, useEffect } from "react";
import { api } from "../../api/client";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Alert from "../../components/ui/Alert";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";

export default function EmergenciesPage() {
  const [emergencies, setEmergencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({ description: "", location_text: "" });

  useEffect(() => {
    api.get("/api/triage/emergencies/")
      .then((d) => setEmergencies(d.results || d))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    setSubmitting(true);
    try {
      const newCase = await api.post("/api/triage/emergencies/", form);
      setEmergencies((prev) => [newCase, ...prev]);
      setSuccess("Emergency report submitted. Help is being dispatched.");
      setForm({ description: "", location_text: "" });
      setShowForm(false);
    } catch (err) {
      setError(err?.detail || "Failed to submit emergency. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner center />;

  return (
    <div className="page">
      <div className="emergency-banner">
        <div>
          <h3>🚨 Emergency Services</h3>
          <p>For life-threatening situations, also call 0800 723 253 (Kenya Emergency)</p>
        </div>
        <Button variant="danger" onClick={() => setShowForm(!showForm)}>
          {showForm ? "✕ Close" : "Report Emergency"}
        </Button>
      </div>

      {showForm && (
        <div className="card form-card">
          <div className="card-header">
            <h3 className="card-title">🚨 Submit Emergency Report</h3>
          </div>
          <form onSubmit={submit}>
            <Alert type="error" message={error} />
            <Alert type="success" message={success} />

            <div className="form-field">
              <label className="form-label">Emergency description *</label>
              <textarea
                name="description" className="form-input form-textarea" rows={4}
                placeholder="Describe the emergency clearly…"
                value={form.description} onChange={handle} required
              />
            </div>
            <div className="form-field">
              <label className="form-label">Your current location *</label>
              <input
                name="location_text" className="form-input"
                placeholder="e.g. Near Kencom Bus Stop, Nairobi CBD"
                value={form.location_text} onChange={handle} required
              />
            </div>
            <div className="form-row">
              <Button type="submit" variant="danger" loading={submitting}>Submit Emergency</Button>
              <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </form>
        </div>
      )}

      {emergencies.length === 0 ? (
        <EmptyState icon="✅" title="No emergencies reported" message="You have no active or past emergency cases." />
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
                    <p className="emerg-facility">🏥 Assigned: {e.assigned_facility.name}</p>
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
