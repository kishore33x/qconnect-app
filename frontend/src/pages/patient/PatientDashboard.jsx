import { useEffect, useMemo, useState } from 'react';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import StatCard from '../../components/ui/StatCard';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import LayoutHeading from '../../components/LayoutHeading';
import { formatDate, formatDateTime, getStatusLabel, getStatusTone } from '../../utils/appointment';
import { useAuth } from '../../context/AuthContext';

const today = new Date().toISOString().slice(0, 10);

export default function PatientDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/appointments');
      setAppointments(data.appointments || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const summary = useMemo(() => {
    const activeAppointments = appointments.filter((appointment) => ['pending', 'approved'].includes(appointment.status));
    const historyAppointments = appointments.filter((appointment) => appointment.status === 'completed' || appointment.status === 'rejected');
    const active = activeAppointments[0] || null;
    const upcoming = activeAppointments.filter((appointment) => appointment.appointmentDate >= today);
    return { active, upcoming, historyAppointments };
  }, [appointments]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 rounded-3xl bg-white px-6 py-4 shadow-soft">
          <Spinner />
          <span className="text-sm font-semibold text-slate-700">Loading patient dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <LayoutHeading
        eyebrow="Patient dashboard"
        title={`Welcome back, ${user?.name?.split(' ')[0] || 'Patient'}`}
        description="Track your current appointment, queue position, and recent history from one view."
        actions={[
          <Button key="refresh" variant="outline" onClick={fetchAppointments}>Refresh Data</Button>,
        ]}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Active appointment" value={summary.active ? '1' : '0'} helper={summary.active ? summary.active.doctor?.name || 'Assigned doctor' : 'No active booking'} />
        <StatCard label="Queue position" value={summary.active?.queuePosition || '-'} helper={summary.active ? `Token ${summary.active.tokenNumber}` : 'Waiting for approval'} />
        <StatCard label="Upcoming appointments" value={summary.upcoming.length} helper="Booked or approved visits" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <Card className="p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-slate-900">Active appointment</h2>
            {summary.active ? (
              <Badge tone={getStatusTone(summary.active.status, summary.active.cancelledBy === 'patient')}>{getStatusLabel(summary.active)}</Badge>
            ) : null}
          </div>
          {summary.active ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Doctor</p>
                <p className="mt-1 font-bold text-slate-900">{summary.active.doctor?.name || 'Assigned doctor'}</p>
                <p className="text-sm text-slate-500">{summary.active.doctor?.specialization || ''}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Token number</p>
                <p className="mt-1 text-3xl font-bold text-hospital-700">{summary.active.tokenNumber}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Queue position</p>
                <p className="mt-1 text-3xl font-bold text-hospital-700">{summary.active.queuePosition || '-'}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Appointment date</p>
                <p className="mt-1 font-bold text-slate-900">{formatDate(summary.active.appointmentDate)}</p>
                <p className="text-sm text-slate-500">Created {formatDateTime(summary.active.createdAt)}</p>
              </div>
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
              No active appointment yet. Book one from the appointment page to get started.
            </div>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-bold text-slate-900">Upcoming appointments</h2>
          <div className="mt-5 space-y-4">
            {summary.upcoming.length ? (
              summary.upcoming.slice(0, 4).map((appointment) => (
                <div key={appointment.id} className="flex items-start justify-between gap-4 rounded-2xl bg-slate-50 p-4">
                  <div>
                    <p className="font-semibold text-slate-900">{appointment.doctor?.name || 'Doctor'}</p>
                    <p className="text-sm text-slate-500">{appointment.doctor?.specialization || ''}</p>
                    <p className="mt-2 text-sm text-slate-500">{formatDate(appointment.appointmentDate)}</p>
                  </div>
                  <Badge tone={getStatusTone(appointment.status, appointment.cancelledBy === 'patient')}>{getStatusLabel(appointment)}</Badge>
                </div>
              ))
            ) : (
              <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">No upcoming appointments found.</p>
            )}
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Recent history</h2>
          <span className="text-sm text-slate-500">Latest 5 records</span>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3">Doctor</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Token</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {appointments.slice(0, 5).map((appointment) => (
                <tr key={appointment.id}>
                  <td className="px-4 py-4 text-sm font-medium text-slate-900">{appointment.doctor?.name || '-'}</td>
                  <td className="px-4 py-4 text-sm text-slate-600">{formatDate(appointment.appointmentDate)}</td>
                  <td className="px-4 py-4 text-sm text-slate-600">{appointment.tokenNumber}</td>
                  <td className="px-4 py-4">
                    <Badge tone={getStatusTone(appointment.status, appointment.cancelledBy === 'patient')}>{getStatusLabel(appointment)}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
