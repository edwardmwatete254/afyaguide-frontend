import { useState, useEffect } from "react";
import { api } from "../../api/client";
import Badge from "../../components/ui/Badge";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";
import { Link } from "react-router-dom";

const URGENCY_BG = {
  low: "#d1fae5", medium: "#fef3c7",
  high: "#fee2e2", critical: "#ede9fe",
};
const URGENCY_BORDER = {
  low: "#10b981", medium: "#f59e0b",
  high: "#ef4444", critical: "#7c3aed",
};

export default function ReferralsPage() {
  const [referrals, setReferrals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/api/referrals/")
      .then((d) => setReferrals(d.results || d))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner center />;

  return (
    <div className="page">
      {/* Info banner */}
      <div className="page-intro">
        ℹ️ Referrals are generated automatically after each triage assessment when a
        facility is recommended. Submit a triage assessment to generate one.
      </div>

      {referrals.length === 0 ? (
        <EmptyState
          icon="🔀"
          title="No referrals yet"
          message="Complete a triage assessment and a referral will appear here automatically."
          action={
            <Link to="/dashboard/triage" className="btn btn-primary">
              Start Triage Assessment
            </Link>
          }
        />
      ) : (
        <div className="referrals-list">
          {referrals.map((r) => (
            <div key={r.id} className="referral-card">

              {/* Header row */}
              <div className="referral-header">
                <div className="referral-title-row">
                  <span className="referral-id">Referral #{r.id}</span>
                  <Badge value={r.status} label={r.status_display} />
                </div>
                <p className="referral-date">
                  {new Date(r.created_at).toLocaleDateString("en-KE", {
                    day: "numeric", month: "long", year: "numeric",
                  })}
                </p>
              </div>

              <div className="referral-body">

                {/* Facility section */}
                <div className="referral-section">
                  <p className="referral-section-label">🏥 Referred Facility</p>
                  <p className="referral-facility-name">{r.facility?.name}</p>
                  <p className="referral-facility-meta">
                    {r.facility?.level_display} · {r.facility?.county}
                  </p>
                  {r.facility?.phone && (
                    <p className="referral-facility-meta">📞 {r.facility.phone}</p>
                  )}
                  {r.facility?.has_emergency && (
                    <span
                      className="badge badge-danger"
                      style={{ marginTop: 6, display: "inline-flex" }}
                    >
                      🚨 Emergency Capable
                    </span>
                  )}
                </div>

                {/* Triage case section */}
                {r.triage_case && (
                  <div
                    className="referral-section referral-triage"
                    style={{
                      background: URGENCY_BG[r.triage_case.urgency],
                      borderLeft: `4px solid ${URGENCY_BORDER[r.triage_case.urgency]}`,
                    }}
                  >
                    <p className="referral-section-label">
                      🩺 Triage Case #{r.triage_case.id}
                    </p>
                    <div className="referral-triage-badges">
                      <Badge
                        value={r.triage_case.urgency}
                        label={r.triage_case.urgency_display}
                      />
                      <Badge
                        value={r.triage_case.status}
                        label={r.triage_case.status_display}
                      />
                      <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                        Confidence: {(r.triage_case.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                    <p className="referral-symptoms">
                      {r.triage_case.symptoms_text}
                    </p>
                  </div>
                )}

                {/* Reason */}
                <div className="referral-section">
                  <p className="referral-section-label">📋 Referral Reason</p>
                  <p className="referral-reason">{r.reason}</p>
                </div>

              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}