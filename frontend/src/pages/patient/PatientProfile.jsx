import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import LayoutHeading from '../../components/LayoutHeading';
import { useAuth } from '../../context/AuthContext';

export default function PatientProfile() {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', phone: '' });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm({
      name: user?.name || '',
      phone: user?.phone || '',
    });
  }, [user]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.name) nextErrors.name = 'Name is required';
    if (!form.phone) nextErrors.phone = 'Phone is required';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    try {
      setSaving(true);
      await updateProfile(form);
      navigate('/patient/dashboard');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <LayoutHeading
        eyebrow="Profile"
        title="Edit patient profile"
        description="Keep your account details up to date so doctors can contact you easily."
      />

      <Card className="max-w-2xl p-6">
        <form className="space-y-5" onSubmit={handleSubmit}>
          <Input label="Name" name="name" value={form.name} onChange={handleChange} error={errors.name} />
          <Input label="Phone" name="phone" value={form.phone} onChange={handleChange} error={errors.phone} />
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
