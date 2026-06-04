export const formatDate = (value) => {
  if (!value) {
    return '-';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

export const formatDateTime = (value) => {
  if (!value) {
    return '-';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
};

export const getStatusTone = (status, cancelledByPatient = false) => {
  if (status === 'completed') return 'green';
  if (status === 'approved') return 'blue';
  if (status === 'pending') return 'amber';
  if (status === 'rejected' && cancelledByPatient) return 'slate';
  return 'rose';
};

export const getStatusLabel = (appointment) => {
  if (!appointment) return 'Unknown';
  if (appointment.status === 'rejected' && appointment.cancelledBy === 'patient') return 'Cancelled';
  return appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1);
};

export const buildQueueSummary = (appointments) => {
  const active = appointments.filter((item) => item.status === 'approved');
  const pending = appointments.filter((item) => item.status === 'pending');
  const completed = appointments.filter((item) => item.status === 'completed');
  return { active, pending, completed, total: appointments.length };
};
