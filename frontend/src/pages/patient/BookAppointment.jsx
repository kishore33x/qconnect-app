import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Input';
import LayoutHeading from '../../components/LayoutHeading';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import { formatDate, getStatusLabel, getStatusTone } from '../../utils/appointment';

export default function BookAppointment() {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [form, setForm] = useState({ doctorId: '', appointmentDate: new Date().toISOString().slice(0, 10), reason: '' });
  const [errors, setErrors] = useState({});

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/auth/doctors');
      setDoctors(data.doctors || []);
      if (data.doctors?.length) {
        setSelectedDoctor(data.doctors[0]._id || data.doctors[0].id);
        setForm((current) => ({ ...current, doctorId: data.doctors[0]._id || data.doctors[0].id }));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const selectedDoctorRecord = useMemo(
    () => doctors.find((doctor) => String(doctor._id || doctor.id) === String(selectedDoctor)) || null,
    [doctors, selectedDoctor]
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    if (name === 'doctorId') {
      setSelectedDoctor(value);
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.doctorId) nextErrors.doctorId = 'Please choose a doctor';
    if (!form.appointmentDate) nextErrors.appointmentDate = 'Date is required';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    try {
      setBooking(true);
      const { data } = await api.post('/appointments', form);
      toast.success(`Appointment booked. Token ${data.appointment.tokenNumber}`);
      navigate('/patient/dashboard');
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Unable to book appointment');
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 rounded-3xl bg-white px-6 py-4 shadow-soft">
          <Spinner />
          <span className="text-sm font-semibold text-slate-700">Loading doctors...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <LayoutHeading
        eyebrow="Book appointment"
        title="Select a doctor and generate a token automatically"
        description="Choose the preferred doctor, select a date, and submit the request to enter the queue."
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <Card className="p-6">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <Select label="Doctor" name="doctorId" value={form.doctorId} onChange={handleChange} error={errors.doctorId}>
              {doctors.map((doctor) => (
                <option key={doctor._id || doctor.id} value={doctor._id || doctor.id}>
                  {doctor.name} - {doctor.specialization}
                </option>
              ))}
            </Select>
            <Input label="Appointment date" type="date" name="appointmentDate" value={form.appointmentDate} onChange={handleChange} error={errors.appointmentDate} />
            <Textarea label="Reason for visit" name="reason" value={form.reason} onChange={handleChange} placeholder="Optional reason for your visit" />
            <Button type="submit" className="w-full" disabled={booking}>
              {booking ? 'Booking...' : 'Submit Appointment'}
            </Button>
          </form>
        </Card>

        <div className="space-y-4">
          <Card className="p-6">
            <h2 className="text-xl font-bold text-slate-900">Selected doctor</h2>
            {selectedDoctorRecord ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Name</p>
                  <p className="mt-1 text-lg font-bold text-slate-900">{selectedDoctorRecord.name}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Specialization</p>
                  <p className="mt-1 font-semibold text-slate-900">{selectedDoctorRecord.specialization}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Availability</p>
                  <Badge tone={selectedDoctorRecord.availability ? 'green' : 'rose'}>{selectedDoctorRecord.availability ? 'Available' : 'Unavailable'}</Badge>
                </div>
              </div>
            ) : null}
          </Card>

          <div className="grid gap-4">
            {doctors.map((doctor) => (
              <Card key={doctor._id || doctor.id} className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-bold text-slate-900">{doctor.name}</p>
                    <p className="text-sm text-slate-500">{doctor.specialization}</p>
                    <p className="mt-2 text-sm text-slate-500">{doctor.email}</p>
                  </div>
                  <Badge tone={doctor.availability ? 'green' : 'rose'}>{doctor.availability ? 'Open' : 'Busy'}</Badge>
                </div>
                <div className="mt-4 text-sm text-slate-500">Registered doctors can manage the queue from their dashboard.</div>
                <Button
                  variant={String(doctor._id || doctor.id) === String(selectedDoctor) ? 'primary' : 'outline'}
                  className="mt-4 w-full"
                  onClick={() => {
                    const doctorId = doctor._id || doctor.id;
                    setSelectedDoctor(doctorId);
                    setForm((current) => ({ ...current, doctorId }));
                  }}
                  type="button"
                >
                  {String(doctor._id || doctor.id) === String(selectedDoctor) ? 'Selected' : 'Select Doctor'}
                </Button>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
