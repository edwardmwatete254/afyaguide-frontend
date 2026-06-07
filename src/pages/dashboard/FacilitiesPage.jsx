import { useState, useEffect } from "react";
import { api } from "../../api/client";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";

const LEVEL_LABELS = {
  dispensary: "Dispensary",
  health_center: "Health Centre",
  county_hospital: "County Hospital",
  referral_hospital: "Referral Hospital",
  private_clinic: "Private Clinic",
};

const LEVEL_COLORS = {
  dispensary: "#10b981",
  health_center: "#0ea5e9",
  county_hospital: "#f59e0b",
  referral_hospital: "#7c3aed",
  private_clinic: "#64748b",
};

export default function FacilitiesPage() {
  const [facilities, setFacilities] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [county, setCounty] = useState("");
  const [emergency, setEmergency] = useState(false);
  const [counties, setCounties] = useState([]);

  useEffect(() => {
    api.get("/api/triage/facilities/")
      .then((d) => {
        const list = d.results || d;
        setFacilities(list);
        setFiltered(list);
        setCounties([...new Set(list.map((f) => f.county))].sort());
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let list = facilities;
    if (search) list = list.filter((f) => f.name.toLowerCase().includes(search.toLowerCase()));
    if (county) list = list.filter((f) => f.county === county);
    if (emergency) list = list.filter((f) => f.has_emergency);
    setFiltered(list);
  }, [search, county, emergency, facilities]);

  if (loading) return <Spinner center />;

  return (
    <div className="page">
      {/* Filters */}
      <div className="card filter-bar">
        <input
          className="form-input filter-search"
          placeholder="🔍 Search facilities…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="form-input filter-select" value={county} onChange={(e) => setCounty(e.target.value)}>
          <option value="">All counties</option>
          {counties.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <label className="filter-check">
          <input type="checkbox" checked={emergency} onChange={(e) => setEmergency(e.target.checked)} />
          Emergency only
        </label>
      </div>

      {/* Count */}
      <p className="results-count">{filtered.length} facilit{filtered.length === 1 ? "y" : "ies"} found</p>

      {filtered.length === 0 ? (
        <EmptyState icon="🏥" title="No facilities match" message="Try adjusting your filters." />
      ) : (
        <div className="facility-grid">
          {filtered.map((f) => (
            <div key={f.id} className="facility-card">
              <div className="facility-icon" style={{ background: LEVEL_COLORS[f.level] + "20", color: LEVEL_COLORS[f.level] }}>
                🏥
              </div>
              <div className="facility-body">
                <p className="facility-name">{f.name}</p>
                <p className="facility-level" style={{ color: LEVEL_COLORS[f.level] }}>
                  {LEVEL_LABELS[f.level] || f.level}
                </p>
                <p className="facility-county">📍 {f.county}</p>
                {f.services && <p className="facility-services">{f.services}</p>}
                {f.phone && <p className="facility-phone">📞 {f.phone}</p>}
              </div>
              {f.has_emergency && (
                <span className="emergency-badge">🚨 Emergency</span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
