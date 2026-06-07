import { useEffect, useState } from "react";
import { api } from "../../api/client";
import Badge from "../../components/ui/Badge";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";
import Button from "../../components/ui/Button";

export default function DoctorAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = () => {
    api.get("/api/triage/doctor/appointments/")
      .then((d) => setAppointments(d.results || d))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetch(); }, []);

  const updateStatus = async (id, newStatus) => {
    try {
      await api.patch(`/api/triage/doctor/appointments/${id}/`, { status: newStatus });
      fetch();
    } catch { /* ignore */ }
  };

  if (loading) return <Spinner center />;

  const pending = appointments.filter((a) => a.status === "pending");
  const confirmed = appointments.filter((a) => a.status === "confirmed");
  const past = appointments.filter((a) => ["completed", "cancelled"].includes(a.status));

  const AppointmentCard = ({ a }) => (
    <div className="appt-item">
      <div className="appt-icon">📅</div>
      <div className="appt-body">
        <p className="appt-facility">{a.facility?.name}</p>
        <p className="appt-detail">{new Date(a.appointment_date).toLocaleString("en-KE")}</p>
        <p className="appt-reason">{a.reason}</p>
        {a.assigned_doctor_name && <p className="appt-doctor">👨‍⚕️ {a.assigned_doctor_name}</p>}
      </div>
      <div className="appt-right">
        <Badge value={a.status} label={a.status_display} />
        {a.status === "pending" && (
          <Button size="sm" variant="teal" onClick={() => updateStatus(a.id, "confirmed")}>
            Confirm
          </Button>
        )}
        {a.status === "confirmed" && (
          <Button size="sm" variant="secondary" onClick={() => updateStatus(a.id, "completed")}>
            Complete
          </Button>
        )}
        {(a.status === "pending" || a.status === "confirmed") && (
          <button className="text-btn text-danger" onClick={() => updateStatus(a.id, "cancelled")}>
            Cancel
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="page">
      {appointments.length === 0 ? (
        <EmptyState icon="📅" title="No appointments" message="No appointments have been booked yet." />
      ) : (
        <>
          {pending.length > 0 && (
            <div className="card">
              <div className="card-header"><h3 className="card-title">⏳ Pending ({pending.length})</h3></div>
              <div className="appt-list">{pending.map((a) => <AppointmentCard key={a.id} a={a} />)}</div>
            </div>
          )}
          {confirmed.length > 0 && (
            <div className="card">
              <div className="card-header"><h3 className="card-title">✅ Confirmed ({confirmed.length})</h3></div>
              <div className="appt-list">{confirmed.map((a) => <AppointmentCard key={a.id} a={a} />)}</div>
            </div>
          )}
          {past.length > 0 && (
            <div className="card">
              <div className="card-header"><h3 className="card-title">📁 Past ({past.length})</h3></div>
              <div className="appt-list">{past.map((a) => <AppointmentCard key={a.id} a={a} />)}</div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
