import { useState, useEffect } from "react";
import { api } from "../../api/client";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Alert from "../../components/ui/Alert";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";

const URGENCY_COLORS = { low: "#10b981", medium: "#f59e0b", high: "#ef4444", critical: "#7c3aed" };
const URGENCY_BG = { low: "#d1fae5", medium: "#fef3c7", high: "#fee2e2", critical: "#ede9fe" };

export default function TriagePage() {
  const [form, setForm] = useState({ symptoms_text: "", age: "", gender: "male" });
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [histLoading, setHistLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/api/triage/cases/")
      .then((d) => setHistory(d.results || d))
      .catch(console.error)
      .finally(() => setHistLoading(false));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    setResult(null);
    try {
      const data = await api.post("/api/triage/assess/", {
        symptoms_text: form.symptoms_text,
        age: parseInt(form.age),
        gender: form.gender,
      });
      setResult(data);
      setHistory((prev) => [data, ...prev]);
    } catch (err) {
      setError(err?.symptoms_text?.[0] || err?.detail || "Assessment failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="two-col">
        {/* Assessment form */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">🩺 Symptom Assessment</h3>
          </div>

          <form onSubmit={submit} className="triage-form">
            <Alert type="error" message={error} />

            <div className="form-field">
              <label className="form-label">Describe your symptoms</label>
              <textarea
                className="form-input form-textarea"
                rows={5}
                placeholder="e.g. I have had a high fever with severe body pain for the past two days..."
                value={form.symptoms_text}
                onChange={(e) => setForm({ ...form, symptoms_text: e.target.value })}
                required
                minLength={5}
              />
            </div>

            <div className="form-row">
              <div className="form-field">
                <label className="form-label">Age</label>
                <input
                  type="number" min={0} max={130}
                  className="form-input"
                  placeholder="e.g. 32"
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                  required
                />
              </div>
              <div className="form-field">
                <label className="form-label">Gender</label>
                <select
                  className="form-input"
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <Button type="submit" fullWidth loading={loading}>
              Assess Symptoms
            </Button>
          </form>

          {/* Result */}
          {result && (
            <div
              className="triage-result"
              style={{
                background: URGENCY_BG[result.urgency],
                borderLeft: `4px solid ${URGENCY_COLORS[result.urgency]}`,
              }}
            >
              <div className="result-top">
                <div>
                  <p className="result-label">Urgency Level</p>
                  <Badge value={result.urgency} label={result.urgency_display} />
                </div>
                <div>
                  <p className="result-label">Confidence</p>
                  <p className="result-conf">{(result.confidence * 100).toFixed(0)}%</p>
                </div>
              </div>
              <div className="result-rec">
                <p className="result-rec-title">Recommendation</p>
                <p>{result.recommendation}</p>
              </div>
              {result.recommended_facility && (
                <div className="result-facility">
                  <p className="result-rec-title">Recommended Facility</p>
                  <p>
                    🏥 {result.recommended_facility.name} — {result.recommended_facility.county}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* History */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">📋 Triage History</h3>
          </div>
          {histLoading ? (
            <Spinner center />
          ) : history.length === 0 ? (
            <EmptyState icon="📋" title="No cases yet" message="Your triage history will appear here." />
          ) : (
            <div className="history-list">
              {history.map((c) => (
                <div key={c.id} className="history-item">
                  <div className="history-body">
                    <p className="history-symptoms">{c.symptoms_text.slice(0, 80)}{c.symptoms_text.length > 80 ? "…" : ""}</p>
                    <p className="history-date">{new Date(c.created_at).toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" })}</p>
                    {c.recommended_facility && (
                      <p className="history-facility">🏥 {c.recommended_facility.name}</p>
                    )}
                  </div>
                  <div className="history-badges">
                    <Badge value={c.urgency} label={c.urgency_display} />
                    <Badge value={c.status} label={c.status_display} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
