import { useEffect, useMemo, useState } from 'react';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import StatCard from '../../components/ui/StatCard';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import LayoutHeading from '../../components/LayoutHeading';
import { formatDate, getStatusLabel, getStatusTone } from '../../utils/appointment';
import { useAuth } from '../../context/AuthContext';

const today = new Date().toISOString().slice(0, 10);

export default function DoctorDashboard() {
  const { user, updateProfile } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [queue, setQueue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [appointmentsRes, queueRes] = await Promise.all([api.get('/appointments'), api.get('/queue')]);
      setAppointments(appointmentsRes.data.appointments || []);
      setQueue(queueRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const summary = useMemo(() => {
    const doctorAppointments = appointments;
    const pending = doctorAppointments.filter((appointment) => appointment.status === 'pending');
    const approved = doctorAppointments.filter((appointment) => appointment.status === 'approved');
    const completed = doctorAppointments.filter((appointment) => appointment.status === 'completed');
    const todaysQueue = doctorAppointments.filter((appointment) => appointment.appointmentDate === today && ['approved', 'completed'].includes(appointment.status));
    return {
      total: doctorAppointments.length,
      pending: pending.length,
      completed: completed.length,
      todaysQueue: todaysQueue.length,
      pendingAppointments: pending,
      approvedAppointments: approved,
      completedAppointments: completed,
    };
  }, [appointments]);

  const toggleAvailability = async () => {
    try {
      setSaving(true);
      await updateProfile({ availability: !user?.availability });
      fetchData();
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 rounded-3xl bg-white px-6 py-4 shadow-soft">
          <Spinner />
          <span className="text-sm font-semibold text-slate-700">Loading doctor dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <LayoutHeading
        eyebrow="Doctor dashboard"
        title={`Welcome, ${user?.name || 'Doctor'}`}
        description="Review today’s queue, manage availability, and keep appointments moving."
        actions={[
          <Button key="refresh" variant="outline" onClick={fetchData}>
            Refresh Data
          </Button>,
          <Button key="availability" onClick={toggleAvailability} disabled={saving}>
            {user?.availability ? 'Mark Unavailable' : 'Mark Available'}
          </Button>,
        ]}
      />

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Total appointments" value={summary.total} helper="All records for your account" />
        <StatCard label="Pending appointments" value={summary.pending} helper="Waiting for approval" />
        <StatCard label="Completed appointments" value={summary.completed} helper="Consultations finished" />
        <StatCard label="Today's queue" value={summary.todaysQueue} helper={queue?.currentToken ? `Current token ${queue.currentToken.tokenNumber}` : 'No active token'} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-slate-900">Today’s appointments</h2>
            <Badge tone={user?.availability ? 'green' : 'rose'}>{user?.availability ? 'Available' : 'Unavailable'}</Badge>
          </div>
          <div className="mt-5 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Token</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.slice(0, 8).map((appointment) => (
                  <tr key={appointment.id}>
                    <td className="px-4 py-4 text-sm font-medium text-slate-900">{appointment.patient?.name || '-'}</td>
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

        <Card className="p-6">
          <h2 className="text-xl font-bold text-slate-900">Queue snapshot</h2>
          {queue?.currentToken ? (
            <div className="mt-5 rounded-3xl bg-hospital-50 p-5">
              <p className="text-sm font-semibold text-hospital-700">Currently called</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">{queue.currentToken.patient?.name || '-'}</p>
              <p className="mt-1 text-sm text-slate-600">Token #{queue.currentToken.tokenNumber} - Position {queue.currentToken.queuePosition}</p>
            </div>
          ) : (
            <div className="mt-5 rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-500">No current token is active.</div>
          )}
          <div className="mt-5 space-y-3">
            {(queue?.queue || []).slice(0, 5).map((appointment) => (
              <div key={appointment.id} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                <div>
                  <p className="font-semibold text-slate-900">{appointment.patient?.name || '-'}</p>
                  <p className="text-sm text-slate-500">Token #{appointment.tokenNumber}</p>
                </div>
                <Badge tone="blue">Position {appointment.queuePosition}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
