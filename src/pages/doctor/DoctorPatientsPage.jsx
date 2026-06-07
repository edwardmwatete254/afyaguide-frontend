import { useEffect, useState } from "react";
import { api } from "../../api/client";
import Badge from "../../components/ui/Badge";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";
import Button from "../../components/ui/Button";
import Alert from "../../components/ui/Alert";

export default function DoctorPatientsPage({ assignedOnly = false }) {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState({ note: "", diagnosis: "", prescription: "", follow_up_date: "" });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [urgencyFilter, setUrgencyFilter] = useState("");

  const fetchCases = () => {
    setLoading(true);
    let url = "/api/triage/doctor/cases/?";
    if (assignedOnly) url += "assigned=me&";
    if (statusFilter) url += `status=${statusFilter}&`;
    if (urgencyFilter) url += `urgency=${urgencyFilter}&`;
    api.get(url)
      .then((d) => setCases(d.results || d))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCases(); }, [assignedOnly, statusFilter, urgencyFilter]);

  const assignSelf = async (caseId) => {
    try {
      await api.patch(`/api/triage/doctor/cases/${caseId}/`, { assign_self: true });
      fetchCases();
    } catch { /* ignore */ }
  };

  const updateStatus = async (caseId, newStatus) => {
    try {
      await api.patch(`/api/triage/doctor/cases/${caseId}/`, { status: newStatus });
      fetchCases();
      if (selected?.id === caseId) setSelected((p) => ({ ...p, status: newStatus }));
    } catch { /* ignore */ }
  };

  const submitNote = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    setSubmitting(true);
    try {
      await api.post(`/api/triage/cases/${selected.id}/notes/add/`, note);
      setSuccess("Clinical note added successfully.");
      setNote({ note: "", diagnosis: "", prescription: "", follow_up_date: "" });
      fetchCases();
    } catch (err) {
      setError(err?.detail || "Failed to add note.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner center />;

  return (
    <div className="page">
      {/* Filters */}
      <div className="card filter-bar">
        <select className="form-input filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="referred">Referred</option>
        </select>
        <select className="form-input filter-select" value={urgencyFilter} onChange={(e) => setUrgencyFilter(e.target.value)}>
          <option value="">All urgency levels</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <p className="results-count" style={{ marginLeft: "auto" }}>{cases.length} cases</p>
      </div>

      {cases.length === 0 ? (
        <EmptyState icon="👥" title="No cases found" message="No triage cases match the selected filters." />
      ) : (
        <div className="two-col" style={{ alignItems: "start" }}>
          {/* Case list */}
          <div className="card" style={{ padding: 0 }}>
            {cases.map((c) => (
              <div
                key={c.id}
                className={`patient-case-item ${selected?.id === c.id ? "case-selected" : ""}`}
                onClick={() => setSelected(c)}
              >
                <div className="case-top">
                  <div>
                    <p className="case-patient-name">{c.patient_name}</p>
                    <p className="case-patient-email">{c.patient_email}</p>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "flex-end" }}>
                    <Badge value={c.urgency} label={c.urgency_display} />
                    <Badge value={c.status} label={c.status_display} />
                  </div>
                </div>
                <p className="case-symptoms">{c.symptoms_text.slice(0, 100)}…</p>
                <div className="case-meta">
                  <span>📅 {new Date(c.created_at).toLocaleDateString("en-KE")}</span>
                  {c.assigned_doctor_name
                    ? <span>👨‍⚕️ {c.assigned_doctor_name}</span>
                    : <span className="unassigned">Unassigned</span>}
                </div>
              </div>
            ))}
          </div>

          {/* Case detail panel */}
          {selected ? (
            <div className="card case-detail-panel">
              <div className="card-header">
                <h3 className="card-title">Case #{selected.id} — {selected.patient_name}</h3>
                <button className="text-btn" onClick={() => setSelected(null)}>✕</button>
              </div>

              <div className="case-detail-section">
                <p className="detail-label">Patient</p>
                <p>{selected.patient_name} · {selected.patient_email}</p>
              </div>

              <div className="case-detail-section">
                <p className="detail-label">Symptoms</p>
                <p className="case-symptoms-full">{selected.symptoms_text}</p>
              </div>

              <div className="case-detail-row">
                <div className="case-detail-section">
                  <p className="detail-label">Urgency</p>
                  <Badge value={selected.urgency} label={selected.urgency_display} />
                </div>
                <div className="case-detail-section">
                  <p className="detail-label">Confidence</p>
                  <p>{(selected.confidence * 100).toFixed(0)}%</p>
                </div>
                <div className="case-detail-section">
                  <p className="detail-label">Status</p>
                  <Badge value={selected.status} label={selected.status_display} />
                </div>
              </div>

              <div className="case-detail-section">
                <p className="detail-label">AI Recommendation</p>
                <p className="rec-text">{selected.recommendation}</p>
              </div>

              {selected.recommended_facility && (
                <div className="case-detail-section">
                  <p className="detail-label">Recommended Facility</p>
                  <p>🏥 {selected.recommended_facility.name} — {selected.recommended_facility.county}</p>
                </div>
              )}

              {/* Actions */}
              <div className="case-actions">
                {!selected.assigned_doctor_name && (
                  <Button size="sm" variant="teal" onClick={() => assignSelf(selected.id)}>
                    Assign to me
                  </Button>
                )}
                {selected.status !== "resolved" && (
                  <Button size="sm" variant="secondary" onClick={() => updateStatus(selected.id, "in_progress")}>
                    Mark In Progress
                  </Button>
                )}
                {selected.status !== "resolved" && (
                  <Button size="sm" variant="ghost" onClick={() => updateStatus(selected.id, "resolved")}>
                    Mark Resolved
                  </Button>
                )}
              </div>

              {/* Existing clinical notes */}
              {selected.clinical_notes?.length > 0 && (
                <div className="clinical-notes-section">
                  <p className="detail-label">Clinical Notes</p>
                  {selected.clinical_notes.map((n) => (
                    <div key={n.id} className="clinical-note-item">
                      <p className="note-doctor">{n.doctor_name} · {new Date(n.created_at).toLocaleDateString()}</p>
                      <p className="note-text">{n.note}</p>
                      {n.diagnosis && <p className="note-meta">🔬 Diagnosis: {n.diagnosis}</p>}
                      {n.prescription && <p className="note-meta">💊 Prescription: {n.prescription}</p>}
                      {n.follow_up_date && <p className="note-meta">📅 Follow-up: {n.follow_up_date}</p>}
                    </div>
                  ))}
                </div>
              )}

              {/* Add clinical note */}
              <div className="add-note-section">
                <p className="detail-label">Add Clinical Note</p>
                <Alert type="success" message={success} />
                <Alert type="error" message={error} />
                <form onSubmit={submitNote} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <textarea
                    className="form-input form-textarea" rows={3}
                    placeholder="Clinical observations…"
                    value={note.note}
                    onChange={(e) => setNote({ ...note, note: e.target.value })}
                    required
                  />
                  <input className="form-input" placeholder="Diagnosis (optional)" value={note.diagnosis} onChange={(e) => setNote({ ...note, diagnosis: e.target.value })} />
                  <textarea className="form-input form-textarea" rows={2} placeholder="Prescription (optional)" value={note.prescription} onChange={(e) => setNote({ ...note, prescription: e.target.value })} />
                  <div className="form-field">
                    <label className="form-label">Follow-up date</label>
                    <input type="date" className="form-input" value={note.follow_up_date} onChange={(e) => setNote({ ...note, follow_up_date: e.target.value })} />
                  </div>
                  <Button type="submit" size="sm" variant="teal" loading={submitting}>Save Note</Button>
                </form>
              </div>
            </div>
          ) : (
            <div className="card" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 300 }}>
              <p style={{ color: "var(--text-muted)", fontSize: 14 }}>← Select a case to view details</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
