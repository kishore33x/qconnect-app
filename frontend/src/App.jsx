import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import AppLayout from './layouts/AppLayout';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import PatientLogin from './pages/PatientLogin';
import PatientRegister from './pages/PatientRegister';
import DoctorLogin from './pages/DoctorLogin';
import DoctorRegister from './pages/DoctorRegister';
import PatientDashboard from './pages/patient/PatientDashboard';
import BookAppointment from './pages/patient/BookAppointment';
import PatientHistory from './pages/patient/PatientHistory';
import PatientProfile from './pages/patient/PatientProfile';
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import QueueManagement from './pages/doctor/QueueManagement';

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <PublicLayout>
            <HomePage />
          </PublicLayout>
        }
      />
      <Route
        path="/about"
        element={
          <PublicLayout>
            <AboutPage />
          </PublicLayout>
        }
      />
      <Route
        path="/patient/login"
        element={
          <PublicLayout>
            <PatientLogin />
          </PublicLayout>
        }
      />
      <Route
        path="/patient/register"
        element={
          <PublicLayout>
            <PatientRegister />
          </PublicLayout>
        }
      />
      <Route
        path="/doctor/login"
        element={
          <PublicLayout>
            <DoctorLogin />
          </PublicLayout>
        }
      />
      <Route
        path="/doctor/register"
        element={
          <PublicLayout>
            <DoctorRegister />
          </PublicLayout>
        }
      />

      <Route
        path="/patient"
        element={
          <ProtectedRoute allowedRoles={['patient']}>
            <AppLayout>
              <Navigate to="/patient/dashboard" replace />
            </AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient/dashboard"
        element={
          <ProtectedRoute allowedRoles={['patient']}>
            <AppLayout>
              <PatientDashboard />
            </AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient/book"
        element={
          <ProtectedRoute allowedRoles={['patient']}>
            <AppLayout>
              <BookAppointment />
            </AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient/history"
        element={
          <ProtectedRoute allowedRoles={['patient']}>
            <AppLayout>
              <PatientHistory />
            </AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient/profile"
        element={
          <ProtectedRoute allowedRoles={['patient']}>
            <AppLayout>
              <PatientProfile />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/doctor"
        element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <AppLayout>
              <Navigate to="/doctor/dashboard" replace />
            </AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/dashboard"
        element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <AppLayout>
              <DoctorDashboard />
            </AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/queue"
        element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <AppLayout>
              <QueueManagement />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
