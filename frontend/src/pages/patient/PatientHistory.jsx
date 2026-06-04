import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import LayoutHeading from '../../components/LayoutHeading';
import Spinner from '../../components/ui/Spinner';
import { formatDate, getStatusLabel, getStatusTone } from '../../utils/appointment';

export default function PatientHistory() {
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

  const handleCancel = async (id) => {
    try {
      await api.delete(`/appointments/${id}`);
      toast.success('Appointment cancelled');
      fetchAppointments();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Unable to cancel appointment');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 rounded-3xl bg-white px-6 py-4 shadow-soft">
          <Spinner />
          <span className="text-sm font-semibold text-slate-700">Loading appointment history...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <LayoutHeading
        eyebrow="Appointment history"
        title="Review past, active, and cancelled bookings"
        description="Use history to track consultation outcomes and manage upcoming appointments."
      />

      <Card className="p-6">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3">Doctor</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Token</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {appointments.map((appointment) => (
                <tr key={appointment.id}>
                  <td className="px-4 py-4 text-sm font-medium text-slate-900">{appointment.doctor?.name || '-'}</td>
                  <td className="px-4 py-4 text-sm text-slate-600">{formatDate(appointment.appointmentDate)}</td>
                  <td className="px-4 py-4 text-sm text-slate-600">{appointment.tokenNumber}</td>
                  <td className="px-4 py-4">
                    <Badge tone={getStatusTone(appointment.status, appointment.cancelledBy === 'patient')}>{getStatusLabel(appointment)}</Badge>
                  </td>
                  <td className="px-4 py-4">
                    {['pending', 'approved'].includes(appointment.status) ? (
                      <Button variant="danger" onClick={() => handleCancel(appointment.id)}>
                        Cancel
                      </Button>
                    ) : (
                      <span className="text-sm text-slate-400">-</span>
                    )}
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
