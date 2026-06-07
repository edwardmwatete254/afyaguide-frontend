import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";

// Auth pages
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import DoctorRegisterPage from "./pages/auth/DoctorRegisterPage";

// Patient dashboard
import DashboardLayout from "./components/layout/DashboardLayout";
import OverviewPage from "./pages/dashboard/OverviewPage";
import ProfilePage from "./pages/dashboard/ProfilePage";
import TriagePage from "./pages/dashboard/TriagePage";
import AppointmentsPage from "./pages/dashboard/AppointmentsPage";
import EmergenciesPage from "./pages/dashboard/EmergenciesPage";
import ReferralsPage from "./pages/dashboard/ReferralsPage";
import FacilitiesPage from "./pages/dashboard/FacilitiesPage";

// Doctor dashboard
import DoctorLayout from "./components/layout/DoctorLayout";
import DoctorOverviewPage from "./pages/doctor/DoctorOverviewPage";
import DoctorPatientsPage from "./pages/doctor/DoctorPatientsPage";
import DoctorAppointmentsPage from "./pages/doctor/DoctorAppointmentsPage";
import DoctorEmergenciesPage from "./pages/doctor/DoctorEmergenciesPage";
import DoctorProfilePage from "./pages/doctor/DoctorProfilePage";

function FullPageSpinner() {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh" }}>
      <div style={{ width: 40, height: 40, border: "3px solid #e2e8f0", borderTop: "3px solid #0ea5e9", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

/** Redirect authenticated users to their role-appropriate dashboard. */
function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <FullPageSpinner />;
  if (user) {
    if (user.role === "doctor") return <Navigate to="/doctor/dashboard" replace />;
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

/** Only patients can access /dashboard routes. */
function PatientRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <FullPageSpinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "doctor") return <Navigate to="/doctor/dashboard" replace />;
  return children;
}

/** Only doctors can access /doctor routes. */
function DoctorRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <FullPageSpinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "doctor") return <Navigate to="/dashboard" replace />;
  return children;
}

/** Root redirect — send to correct dashboard based on role. */
function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <FullPageSpinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "doctor") return <Navigate to="/doctor/dashboard" replace />;
  return <Navigate to="/dashboard" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RootRedirect />} />

          {/* Public auth routes */}
          <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
          <Route path="/register/doctor" element={<PublicRoute><DoctorRegisterPage /></PublicRoute>} />

          {/* Patient dashboard */}
          <Route path="/dashboard" element={<PatientRoute><DashboardLayout /></PatientRoute>}>
            <Route index element={<OverviewPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="triage" element={<TriagePage />} />
            <Route path="appointments" element={<AppointmentsPage />} />
            <Route path="emergencies" element={<EmergenciesPage />} />
            <Route path="referrals" element={<ReferralsPage />} />
            <Route path="facilities" element={<FacilitiesPage />} />
          </Route>

          {/* Doctor dashboard */}
          <Route path="/doctor/dashboard" element={<DoctorRoute><DoctorLayout /></DoctorRoute>}>
            <Route index element={<DoctorOverviewPage />} />
            <Route path="patients" element={<DoctorPatientsPage assignedOnly={false} />} />
            <Route path="my-patients" element={<DoctorPatientsPage assignedOnly={true} />} />
            <Route path="appointments" element={<DoctorAppointmentsPage />} />
            <Route path="emergencies" element={<DoctorEmergenciesPage />} />
            <Route path="profile" element={<DoctorProfilePage />} />
          </Route>

          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
