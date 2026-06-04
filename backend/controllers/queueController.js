const asyncHandler = require('express-async-handler');
const {
  buildUserResponse,
  findDoctorById,
  getAppointmentsForDoctorDate,
  getQueueForDoctor,
  normalizeDate,
  recomputeQueuePositions,
  toPlain,
  updateAppointmentById,
} = require('../services/store');

const enrichQueueAppointment = async (appointment) => {
  if (!appointment) {
    return null;
  }

  const plain = toPlain(appointment);
  const doctor = await findDoctorById(plain.doctorId);

  return {
    ...plain,
    doctor: doctor ? buildUserResponse(doctor, 'doctor') : null,
  };
};

const getQueue = asyncHandler(async (req, res) => {
  const doctorId = req.user.id;
  const appointmentDate = normalizeDate(req.query.date || new Date());
  const { queue, current, activeCount } = await getQueueForDoctor(doctorId, appointmentDate);
  const allAppointments = await getAppointmentsForDoctorDate(doctorId, appointmentDate);

  const totalAppointments = allAppointments.length;
  const pending = allAppointments.filter((item) => item.status === 'pending').length;
  const approved = allAppointments.filter((item) => item.status === 'approved').length;
  const completed = allAppointments.filter((item) => item.status === 'completed').length;

  res.json({
    date: appointmentDate,
    stats: {
      totalAppointments,
      pending,
      approved,
      completed,
      activeCount,
    },
    currentToken: current ? await enrichQueueAppointment(current) : null,
    queue: await Promise.all(queue.map((appointment) => enrichQueueAppointment(appointment))),
  });
});

const callNext = asyncHandler(async (req, res) => {
  const doctorId = req.user.id;
  const appointmentDate = normalizeDate(req.body.date || new Date());
  const appointments = await getAppointmentsForDoctorDate(doctorId, appointmentDate);
  const activeQueue = appointments.filter((item) => item.status === 'approved' || item.isCurrent);
  const current = activeQueue.find((item) => item.isCurrent) || null;
  const nextCandidate = current ? activeQueue.find((item) => String(item._id) !== String(current._id)) : activeQueue[0] || null;
  const nextToken = nextCandidate || current;

  if (!nextToken) {
    return res.status(404).json({ message: 'No patients are waiting in the queue' });
  }

  const refreshedAppointments = appointments.map((item) => ({
    ...toPlain(item),
    isCurrent: String(item._id) === String(nextToken._id),
    calledAt: String(item._id) === String(nextToken._id) ? new Date().toISOString() : item.calledAt || null,
  }));

  await Promise.all(
    refreshedAppointments.map((item) =>
      updateAppointmentById(item._id, {
        isCurrent: item.isCurrent,
        calledAt: item.calledAt,
        queuePosition: item.status === 'approved' || item.isCurrent ? item.queuePosition || 0 : 0,
      })
    )
  );

  await recomputeQueuePositions(doctorId, appointmentDate);

  const queueState = await getQueueForDoctor(doctorId, appointmentDate);

  res.json({
    message: 'Next patient called successfully',
    currentToken: queueState.current ? await enrichQueueAppointment(queueState.current) : null,
    queue: await Promise.all(queueState.queue.map((appointment) => enrichQueueAppointment(appointment))),
  });
});

const completeToken = asyncHandler(async (req, res) => {
  const doctorId = req.user.id;
  const appointmentDate = normalizeDate(req.body.date || new Date());
  const appointmentId = req.body.appointmentId;
  const queueState = await getQueueForDoctor(doctorId, appointmentDate);
  const target = appointmentId
    ? queueState.queue.find((appointment) => String(appointment._id) === String(appointmentId))
    : queueState.current;

  if (!target) {
    return res.status(404).json({ message: 'No active appointment found to complete' });
  }

  const updated = await updateAppointmentById(target._id, {
    status: 'completed',
    isCurrent: false,
    queuePosition: 0,
    notes: req.body.notes || target.notes || '',
  });

  await recomputeQueuePositions(doctorId, appointmentDate);

  res.json({
    message: 'Appointment marked as completed',
    appointment: await enrichQueueAppointment(updated),
  });
});

module.exports = {
  getQueue,
  callNext,
  completeToken,
};
