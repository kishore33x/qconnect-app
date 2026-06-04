const asyncHandler = require('express-async-handler');
const {
  buildUserResponse,
  createAppointment,
  deleteAppointmentById,
  findDoctorById,
  findPatientById,
  getAllAppointments,
  getAppointmentById,
  getAppointmentsForDoctorDate,
  getAppointmentsForPatient,
  normalizeDate,
  recomputeQueuePositions,
  toPlain,
  updateAppointmentById,
} = require('../services/store');

const enrichAppointment = async (appointment) => {
  if (!appointment) {
    return null;
  }

  const plain = toPlain(appointment);
  const [patient, doctor] = await Promise.all([findPatientById(plain.patientId), findDoctorById(plain.doctorId)]);

  return {
    ...plain,
    patient: patient ? buildUserResponse(patient, 'patient') : null,
    doctor: doctor ? buildUserResponse(doctor, 'doctor') : null,
  };
};

const getTokenNumber = async (doctorId, appointmentDate) => {
  const appointments = await getAppointmentsForDoctorDate(doctorId, appointmentDate);
  return appointments.length ? Math.max(...appointments.map((appointment) => Number(appointment.tokenNumber) || 0)) + 1 : 1;
};

const createNewAppointment = asyncHandler(async (req, res) => {
  const { doctorId, appointmentDate, reason = '' } = req.body;

  if (!doctorId || !appointmentDate) {
    return res.status(400).json({ message: 'Doctor and appointment date are required' });
  }

  const doctor = await findDoctorById(doctorId);
  if (!doctor) {
    return res.status(404).json({ message: 'Doctor not found' });
  }

  const normalizedDate = normalizeDate(appointmentDate);
  const tokenNumber = await getTokenNumber(doctorId, normalizedDate);

  const appointment = await createAppointment({
    patientId: req.user.id,
    doctorId,
    appointmentDate: normalizedDate,
    tokenNumber,
    queuePosition: 0,
    status: 'pending',
    reason,
    notes: '',
    cancelledBy: '',
    calledAt: null,
    isCurrent: false,
  });

  const populated = await enrichAppointment(appointment);

  res.status(201).json({
    message: 'Appointment booked successfully',
    appointment: populated,
  });
});

const listAppointments = asyncHandler(async (req, res) => {
  const role = req.user.role;
  const data = role === 'patient' ? await getAppointmentsForPatient(req.user.id) : await getAllAppointments();
  const scopedAppointments =
    role === 'doctor'
      ? data.filter((appointment) => String(appointment.doctorId) === String(req.user.id))
      : data;

  const appointments = await Promise.all(
    scopedAppointments.map(async (appointment) => enrichAppointment(appointment))
  );

  res.json({ appointments: appointments.filter(Boolean) });
});

const getAppointment = asyncHandler(async (req, res) => {
  const appointment = await getAppointmentById(req.params.id);

  if (!appointment) {
    return res.status(404).json({ message: 'Appointment not found' });
  }

  const plain = toPlain(appointment);
  if (req.user.role === 'patient' && String(plain.patientId) !== String(req.user.id)) {
    return res.status(403).json({ message: 'Access denied' });
  }

  if (req.user.role === 'doctor' && String(plain.doctorId) !== String(req.user.id)) {
    return res.status(403).json({ message: 'Access denied' });
  }

  res.json({ appointment: await enrichAppointment(appointment) });
});

const updateAppointment = asyncHandler(async (req, res) => {
  const appointment = await getAppointmentById(req.params.id);

  if (!appointment) {
    return res.status(404).json({ message: 'Appointment not found' });
  }

  const plain = toPlain(appointment);
  const isPatientOwner = req.user.role === 'patient' && String(plain.patientId) === String(req.user.id);
  const isDoctorOwner = req.user.role === 'doctor' && String(plain.doctorId) === String(req.user.id);

  if (!isPatientOwner && !isDoctorOwner) {
    return res.status(403).json({ message: 'Access denied' });
  }

  let updatedAppointment = appointment;

  if (isPatientOwner && req.body.action !== 'status') {
    if (plain.status !== 'pending') {
      return res.status(400).json({ message: 'Only pending appointments can be edited by patients' });
    }

    const updates = {};
    if (req.body.doctorId) {
      const doctor = await findDoctorById(req.body.doctorId);
      if (!doctor) {
        return res.status(404).json({ message: 'Doctor not found' });
      }
      updates.doctorId = req.body.doctorId;
    }

    if (req.body.appointmentDate) {
      updates.appointmentDate = normalizeDate(req.body.appointmentDate);
    }

    if (req.body.reason !== undefined) {
      updates.reason = String(req.body.reason || '');
    }

    if (updates.doctorId || updates.appointmentDate) {
      updates.tokenNumber = await getTokenNumber(updates.doctorId || plain.doctorId, updates.appointmentDate || plain.appointmentDate);
      updates.queuePosition = 0;
    }

    updatedAppointment = await updateAppointmentById(req.params.id, updates);
  }

  if (isDoctorOwner || req.body.action === 'status') {
    const nextStatus = req.body.status;
    const allowedStatuses = ['approved', 'rejected', 'completed'];
    if (!allowedStatuses.includes(nextStatus)) {
      return res.status(400).json({ message: 'Invalid appointment status' });
    }

    const updates = { status: nextStatus };

    if (nextStatus === 'approved') {
      updates.queuePosition = plain.queuePosition || 1;
      updates.calledAt = plain.calledAt || null;
      updates.isCurrent = plain.isCurrent || false;
      updates.notes = req.body.notes || plain.notes || '';
    }

    if (nextStatus === 'completed') {
      updates.queuePosition = 0;
      updates.isCurrent = false;
      updates.notes = req.body.notes || plain.notes || '';
    }

    if (nextStatus === 'rejected') {
      updates.queuePosition = 0;
      updates.isCurrent = false;
      updates.notes = req.body.notes || plain.notes || '';
    }

    updatedAppointment = await updateAppointmentById(req.params.id, updates);
    await recomputeQueuePositions(plain.doctorId, plain.appointmentDate);
  }

  res.json({
    message: 'Appointment updated successfully',
    appointment: await enrichAppointment(updatedAppointment),
  });
});

const removeAppointment = asyncHandler(async (req, res) => {
  const appointment = await getAppointmentById(req.params.id);

  if (!appointment) {
    return res.status(404).json({ message: 'Appointment not found' });
  }

  const plain = toPlain(appointment);
  const isOwner = String(plain.patientId) === String(req.user.id) || String(plain.doctorId) === String(req.user.id);

  if (!isOwner) {
    return res.status(403).json({ message: 'Access denied' });
  }

  const updated = await updateAppointmentById(req.params.id, {
    status: 'rejected',
    cancelledBy: req.user.role,
    queuePosition: 0,
    isCurrent: false,
    notes: 'Appointment cancelled',
  });

  await recomputeQueuePositions(plain.doctorId, plain.appointmentDate);

  res.json({
    message: 'Appointment cancelled successfully',
    appointment: await enrichAppointment(updated),
  });
});

module.exports = {
  createNewAppointment,
  listAppointments,
  getAppointment,
  updateAppointment,
  removeAppointment,
};
