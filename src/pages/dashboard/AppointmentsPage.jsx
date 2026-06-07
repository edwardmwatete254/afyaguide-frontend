import { useState, useEffect } from "react";
import { api } from "../../api/client";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Alert from "../../components/ui/Alert";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    facility_id: "", appointment_date: "", reason: "", triage_case_id: "",
  });

  useEffect(() => {
    Promise.all([
      api.get("/api/triage/appointments/"),
      api.get("/api/triage/facilities/"),
      api.get("/api/triage/cases/"),
    ])
      .then(([appts, facs, cs]) => {
        setAppointments(appts.results || appts);
        setFacilities(facs.results || facs);
        setCases(cs.results || cs);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    setSubmitting(true);
    try {
      const payload = {
        facility_id: parseInt(form.facility_id),
        appointment_date: form.appointment_date,
        reason: form.reason,
      };
      if (form.triage_case_id) payload.triage_case_id = parseInt(form.triage_case_id);
      const newAppt = await api.post("/api/triage/appointments/", payload);
      setAppointments((prev) => [newAppt, ...prev]);
      setSuccess("Appointment booked successfully!");
      setForm({ facility_id: "", appointment_date: "", reason: "", triage_case_id: "" });
      setShowForm(false);
    } catch (err) {
      setError(err?.detail || err?.facility_id?.[0] || "Booking failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const cancel = async (id) => {
    try {
      await api.patch(`/api/triage/appointments/${id}/`, { status: "cancelled" });
      setAppointments((prev) => prev.map((a) => a.id === id ? { ...a, status: "cancelled", status_display: "Cancelled" } : a));
    } catch { /* ignore */ }
  };

  if (loading) return <Spinner center />;

  return (
    <div className="page">
      {/* Header actions */}
      <div className="page-actions">
        <Alert type="success" message={success} />
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? "✕ Close Form" : "+ Book Appointment"}
        </Button>
      </div>

      {/* Booking form */}
      {showForm && (
        <div className="card form-card">
          <div className="card-header">
            <h3 className="card-title">📅 Book New Appointment</h3>
          </div>
          <form onSubmit={submit} className="appt-form">
            <Alert type="error" message={error} />

            <div className="form-field">
              <label className="form-label">Facility *</label>
              <select name="facility_id" className="form-input" value={form.facility_id} onChange={handle} required>
                <option value="">Select a facility…</option>
                {facilities.map((f) => (
                  <option key={f.id} value={f.id}>{f.name} — {f.county}</option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label">Date &amp; Time *</label>
              <input type="datetime-local" name="appointment_date" className="form-input" value={form.appointment_date} onChange={handle} required />
            </div>

            <div className="form-field">
              <label className="form-label">Reason *</label>
              <textarea name="reason" className="form-input form-textarea" rows={3} placeholder="Reason for visit…" value={form.reason} onChange={handle} required />
            </div>

            <div className="form-field">
              <label className="form-label">Link to Triage Case (optional)</label>
              <select name="triage_case_id" className="form-input" value={form.triage_case_id} onChange={handle}>
                <option value="">None</option>
                {cases.map((c) => (
                  <option key={c.id} value={c.id}>Case #{c.id} – {c.urgency_display} – {c.symptoms_text.slice(0, 40)}</option>
                ))}
              </select>
            </div>

            <div className="form-row">
              <Button type="submit" loading={submitting}>Book Appointment</Button>
              <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </form>
        </div>
      )}

      {/* List */}
      {appointments.length === 0 ? (
        <EmptyState icon="📅" title="No appointments yet" message="Book your first appointment above." action={<Button onClick={() => setShowForm(true)}>Book Now</Button>} />
      ) : (
        <div className="card">
          <div className="appt-list">
            {appointments.map((a) => (
              <div key={a.id} className="appt-item">
                <div className="appt-icon">📅</div>
                <div className="appt-body">
                  <p className="appt-facility">{a.facility?.name || "Unknown"}</p>
                  <p className="appt-detail">{new Date(a.appointment_date).toLocaleString("en-KE")}</p>
                  <p className="appt-reason">{a.reason}</p>
                </div>
                <div className="appt-right">
                  <Badge value={a.status} label={a.status_display} />
                  {(a.status === "pending" || a.status === "confirmed") && (
                    <button className="text-btn text-danger" onClick={() => cancel(a.id)}>Cancel</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
