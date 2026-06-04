import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import LayoutHeading from '../components/LayoutHeading';
import { useAuth } from '../context/AuthContext';

const initialState = { name: '', email: '', phone: '', password: '', confirmPassword: '' };

export default function PatientRegister() {
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (user?.role === 'patient') {
    return <Navigate to="/patient/dashboard" replace />;
  }

  if (user?.role === 'doctor') {
    return <Navigate to="/doctor/dashboard" replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.name) nextErrors.name = 'Name is required';
    if (!form.email) nextErrors.email = 'Email is required';
    if (!form.phone) nextErrors.phone = 'Phone number is required';
    if (!form.password) nextErrors.password = 'Password is required';
    if (form.password.length < 6) nextErrors.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirmPassword) nextErrors.confirmPassword = 'Passwords do not match';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    try {
      setSubmitting(true);
      await register('patient', form);
      navigate('/patient/dashboard');
    } catch (error) {
      setErrors({ submit: error?.response?.data?.message || 'Unable to register' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto grid min-h-[calc(100vh-88px)] max-w-7xl place-items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid w-full gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
        <LayoutHeading
          eyebrow="New patient"
          title="Patient Registration"
          description="Create a patient account to book appointments and track your queue in real time."
        />
        <Card className="p-8">
          <form className="grid gap-5" onSubmit={handleSubmit}>
            <Input label="Full Name" name="name" value={form.name} onChange={handleChange} error={errors.name} placeholder="Enter your name" />
            <Input label="Email" type="email" name="email" value={form.email} onChange={handleChange} error={errors.email} placeholder="you@example.com" />
            <Input label="Phone" name="phone" value={form.phone} onChange={handleChange} error={errors.phone} placeholder="10 digit mobile number" />
            <Input label="Password" type="password" name="password" value={form.password} onChange={handleChange} error={errors.password} placeholder="Choose a password" />
            <Input label="Confirm Password" type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} error={errors.confirmPassword} placeholder="Re-enter password" />
            {errors.submit ? <p className="text-sm font-medium text-rose-600">{errors.submit}</p> : null}
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? 'Creating account...' : 'Register as Patient'}
            </Button>
          </form>
          <p className="mt-5 text-sm text-slate-600">
            Already have an account? <Link to="/patient/login" className="font-semibold text-hospital-700">Login here</Link>
          </p>
        </Card>
      </div>
    </main>
  );
}
