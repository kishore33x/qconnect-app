import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import LayoutHeading from '../../components/LayoutHeading';
import Spinner from '../../components/ui/Spinner';
import { formatDate, getStatusLabel, getStatusTone } from '../../utils/appointment';

export default function QueueManagement() {
  const [queueState, setQueueState] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [queueRes, appointmentsRes] = await Promise.all([api.get('/queue'), api.get('/appointments')]);
      setQueueState(queueRes.data);
      setAppointments(appointmentsRes.data.appointments || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const updateAppointment = async (id, status) => {
    try {
      setActionLoading(true);
      await api.put(`/appointments/${id}`, { action: 'status', status });
      toast.success(`Appointment ${status}`);
      fetchData();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Unable to update appointment');
    } finally {
      setActionLoading(false);
    }
  };

  const callNext = async () => {
    try {
      setActionLoading(true);
      await api.put('/queue/next', {});
      toast.success('Next patient called');
      fetchData();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Unable to call next patient');
    } finally {
      setActionLoading(false);
    }
  };

  const markComplete = async (appointmentId) => {
    try {
      setActionLoading(true);
      await api.put('/queue/complete', { appointmentId });
      toast.success('Appointment completed');
      fetchData();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Unable to complete appointment');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 rounded-3xl bg-white px-6 py-4 shadow-soft">
          <Spinner />
          <span className="text-sm font-semibold text-slate-700">Loading queue management...</span>
        </div>
      </div>
    );
  }

  const pendingAppointments = appointments.filter((appointment) => appointment.status === 'pending');
  const activeAppointments = appointments.filter((appointment) => appointment.status === 'approved');

  return (
    <div className="space-y-8">
      <LayoutHeading
        eyebrow="Queue management"
        title="Control approvals and call the next token"
        description="Accept pending requests, reject unsuitable visits, and manage the live token flow in one place."
        actions={[
          <Button key="refresh" variant="outline" onClick={fetchData} disabled={actionLoading}>
            Refresh Queue
          </Button>,
          <Button key="next" onClick={callNext} disabled={actionLoading}>
            Call Next Patient
          </Button>,
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">Pending appointments</h2>
            <Badge tone="amber">{pendingAppointments.length} waiting</Badge>
          </div>
          <div className="mt-5 space-y-4">
            {pendingAppointments.length ? (
              pendingAppointments.map((appointment) => (
                <div key={appointment.id} className="rounded-3xl bg-slate-50 p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <p className="text-lg font-bold text-slate-900">{appointment.patient?.name || '-'}</p>
                      <p className="text-sm text-slate-500">{appointment.patient?.phone || ''}</p>
                      <p className="mt-2 text-sm text-slate-500">{formatDate(appointment.appointmentDate)} • Token #{appointment.tokenNumber}</p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <Button onClick={() => updateAppointment(appointment.id, 'approved')} disabled={actionLoading}>
                        Approve
                      </Button>
                      <Button variant="danger" onClick={() => updateAppointment(appointment.id, 'rejected')} disabled={actionLoading}>
                        Reject
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="rounded-2xl border border-dashed border-slate-200 bg-white p-5 text-sm text-slate-500">No pending appointments.</p>
            )}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">Current queue</h2>
            <Badge tone="blue">{queueState?.stats?.activeCount || 0} active</Badge>
          </div>
          {queueState?.currentToken ? (
            <div className="mt-5 rounded-3xl bg-hospital-50 p-5">
              <p className="text-sm font-semibold text-hospital-700">Current token</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">{queueState.currentToken.patient?.name || '-'}</p>
              <p className="mt-1 text-sm text-slate-600">Token #{queueState.currentToken.tokenNumber}</p>
              <div className="mt-4 flex gap-3">
                <Button onClick={() => markComplete(queueState.currentToken.id)} disabled={actionLoading}>
                  Mark Completed
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-5 rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-500">
              No patient is currently called.
            </div>
          )}

          <div className="mt-6 space-y-3">
            {(queueState?.queue || []).map((appointment) => (
              <div key={appointment.id} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                <div>
                  <p className="font-semibold text-slate-900">{appointment.patient?.name || '-'}</p>
                  <p className="text-sm text-slate-500">Token #{appointment.tokenNumber}</p>
                </div>
                <Badge tone={getStatusTone(appointment.status, appointment.cancelledBy === 'patient')}>
                  Position {appointment.queuePosition}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="text-xl font-bold text-slate-900">Approved appointments</h2>
        <div className="mt-5 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Token</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeAppointments.map((appointment) => (
                <tr key={appointment.id}>
                  <td className="px-4 py-4 text-sm font-medium text-slate-900">{appointment.patient?.name || '-'}</td>
                  <td className="px-4 py-4 text-sm text-slate-600">{formatDate(appointment.appointmentDate)}</td>
                  <td className="px-4 py-4 text-sm text-slate-600">{appointment.tokenNumber}</td>
                  <td className="px-4 py-4">
                    <Badge tone={getStatusTone(appointment.status, appointment.cancelledBy === 'patient')}>{getStatusLabel(appointment)}</Badge>
                  </td>
                  <td className="px-4 py-4">
                    <Button variant="outline" onClick={() => markComplete(appointment.id)} disabled={actionLoading}>
                      Mark Completed
                    </Button>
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
