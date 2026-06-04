import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import LayoutHeading from '../components/LayoutHeading';
import { useAuth } from '../context/AuthContext';

const initialState = { email: '', password: '' };

export default function DoctorLogin() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (user?.role === 'doctor') {
    return <Navigate to="/doctor/dashboard" replace />;
  }

  if (user?.role === 'patient') {
    return <Navigate to="/patient/dashboard" replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.email) nextErrors.email = 'Email is required';
    if (!form.password) nextErrors.password = 'Password is required';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    try {
      setSubmitting(true);
      await login('doctor', form);
      navigate('/doctor/dashboard');
    } catch (error) {
      setErrors({ submit: error?.response?.data?.message || 'Unable to login' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto grid min-h-[calc(100vh-88px)] max-w-7xl place-items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid w-full gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
        <LayoutHeading
          eyebrow="Doctor access"
          title="Doctor Login"
          description="Access today’s appointments, queue controls, and patient details from one secure portal."
        />
        <Card className="p-8">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <Input label="Email" type="email" name="email" value={form.email} onChange={handleChange} error={errors.email} placeholder="doctor@example.com" />
            <Input label="Password" type="password" name="password" value={form.password} onChange={handleChange} error={errors.password} placeholder="Enter your password" />
            {errors.submit ? <p className="text-sm font-medium text-rose-600">{errors.submit}</p> : null}
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Login as Doctor'}
            </Button>
          </form>
          <p className="mt-5 text-sm text-slate-600">
            New doctor? <Link to="/doctor/register" className="font-semibold text-hospital-700">Create a doctor account</Link>
          </p>
        </Card>
      </div>
    </main>
  );
}
