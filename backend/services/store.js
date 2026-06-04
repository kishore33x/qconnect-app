const mongoose = require('mongoose');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');

const memoryStore = {
  patients: [],
  doctors: [],
  appointments: [],
};

const clone = (value) => JSON.parse(JSON.stringify(value));

const usingMongo = () => mongoose.connection.readyState === 1;

const toPlain = (doc) => {
  if (!doc) {
    return null;
  }

  if (typeof doc.toObject === 'function') {
    return { ...doc.toObject(), id: doc._id.toString(), _id: doc._id.toString() };
  }

  return { ...doc, id: doc.id || doc._id, _id: doc._id || doc.id };
};

const normalizeDate = (dateValue) => {
  if (!dateValue) {
    return new Date().toISOString().slice(0, 10);
  }

  if (typeof dateValue === 'string' && dateValue.includes('T')) {
    return new Date(dateValue).toISOString().slice(0, 10);
  }

  return String(dateValue).slice(0, 10);
};

const isSameDay = (left, right) => normalizeDate(left) === normalizeDate(right);

const sortByCreatedAt = (items) => [...items].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

const buildUserResponse = (user, role) => {
  if (!user) {
    return null;
  }

  const plain = toPlain(user);
  delete plain.password;
  return { ...plain, role };
};

const findOneByEmail = async (role, email) => {
  const normalizedEmail = String(email).toLowerCase();

  if (usingMongo()) {
    const model = role === 'patient' ? Patient : Doctor;
    return model.findOne({ email: normalizedEmail });
  }

  const collection = role === 'patient' ? memoryStore.patients : memoryStore.doctors;
  return collection.find((item) => item.email === normalizedEmail) || null;
};

const createUser = async (role, payload) => {
  if (usingMongo()) {
    const model = role === 'patient' ? Patient : Doctor;
    return model.create(payload);
  }

  const collection = role === 'patient' ? memoryStore.patients : memoryStore.doctors;
  const record = {
    ...payload,
    _id: `${role}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  collection.push(record);
  return record;
};

const findUserById = async (role, id) => {
  if (usingMongo()) {
    const model = role === 'patient' ? Patient : Doctor;
    return model.findById(id);
  }

  const collection = role === 'patient' ? memoryStore.patients : memoryStore.doctors;
  return collection.find((item) => item._id === id) || null;
};

const updateUserById = async (role, id, updates) => {
  if (usingMongo()) {
    const model = role === 'patient' ? Patient : Doctor;
    return model.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
  }

  const collection = role === 'patient' ? memoryStore.patients : memoryStore.doctors;
  const index = collection.findIndex((item) => item._id === id);
  if (index === -1) {
    return null;
  }

  collection[index] = { ...collection[index], ...updates, updatedAt: new Date().toISOString() };
  return collection[index];
};

const listDoctors = async () => {
  if (usingMongo()) {
    return Doctor.find({}).sort({ name: 1 });
  }

  return [...memoryStore.doctors].sort((left, right) => left.name.localeCompare(right.name));
};

const findDoctorById = async (id) => findUserById('doctor', id);
const findPatientById = async (id) => findUserById('patient', id);

const createAppointment = async (payload) => {
  if (usingMongo()) {
    return Appointment.create(payload);
  }

  const record = {
    ...payload,
    _id: `appointment-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  memoryStore.appointments.push(record);
  return record;
};

const getAppointmentById = async (id) => {
  if (usingMongo()) {
    return Appointment.findById(id);
  }

  return memoryStore.appointments.find((item) => item._id === id) || null;
};

const updateAppointmentById = async (id, updates) => {
  if (usingMongo()) {
    return Appointment.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
  }

  const index = memoryStore.appointments.findIndex((item) => item._id === id);
  if (index === -1) {
    return null;
  }

  memoryStore.appointments[index] = {
    ...memoryStore.appointments[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  return memoryStore.appointments[index];
};

const deleteAppointmentById = async (id) => {
  if (usingMongo()) {
    return Appointment.findByIdAndDelete(id);
  }

  const index = memoryStore.appointments.findIndex((item) => item._id === id);
  if (index === -1) {
    return null;
  }
  const [removed] = memoryStore.appointments.splice(index, 1);
  return removed;
};

const listAppointments = async (filter = {}) => {
  if (usingMongo()) {
    return Appointment.find(filter).sort({ appointmentDate: 1, tokenNumber: 1, createdAt: 1 });
  }

  return memoryStore.appointments
    .filter((item) => Object.entries(filter).every(([key, value]) => String(item[key]) === String(value)))
    .sort((left, right) => {
      if (left.appointmentDate !== right.appointmentDate) {
        return left.appointmentDate.localeCompare(right.appointmentDate);
      }
      if (left.tokenNumber !== right.tokenNumber) {
        return left.tokenNumber - right.tokenNumber;
      }
      return new Date(left.createdAt) - new Date(right.createdAt);
    });
};

const getAllAppointments = async () => {
  if (usingMongo()) {
    return Appointment.find({}).sort({ appointmentDate: 1, tokenNumber: 1, createdAt: 1 });
  }

  return sortByCreatedAt(memoryStore.appointments);
};

const getAppointmentsForDoctorDate = async (doctorId, appointmentDate) => {
  if (usingMongo()) {
    return Appointment.find({ doctorId, appointmentDate }).sort({ tokenNumber: 1, createdAt: 1 });
  }

  return memoryStore.appointments
    .filter((item) => String(item.doctorId) === String(doctorId) && isSameDay(item.appointmentDate, appointmentDate))
    .sort((left, right) => left.tokenNumber - right.tokenNumber);
};

const getAppointmentsForPatient = async (patientId) => {
  if (usingMongo()) {
    return Appointment.find({ patientId }).sort({ appointmentDate: -1, tokenNumber: -1, createdAt: -1 });
  }

  return memoryStore.appointments
    .filter((item) => String(item.patientId) === String(patientId))
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
};

const seedMemoryStore = async ({ patients = [], doctors = [], appointments = [] }) => {
  memoryStore.patients = clone(patients);
  memoryStore.doctors = clone(doctors);
  memoryStore.appointments = clone(appointments);
};

const clearMemoryStore = () => {
  memoryStore.patients = [];
  memoryStore.doctors = [];
  memoryStore.appointments = [];
};

const getQueueForDoctor = async (doctorId, appointmentDate) => {
  const appointments = await getAppointmentsForDoctorDate(doctorId, appointmentDate);
  const active = appointments.filter((item) => item.status === 'approved' || item.isCurrent);
  const current = active.find((item) => item.isCurrent) || active[0] || null;

  const queue = active.map((item, index) => ({
    ...toPlain(item),
    queuePosition: index + 1,
  }));

  return {
    queue,
    current,
    activeCount: queue.length,
  };
};

const recomputeQueuePositions = async (doctorId, appointmentDate) => {
  const appointments = await getAppointmentsForDoctorDate(doctorId, appointmentDate);
  const active = appointments.filter((item) => item.status === 'approved' || item.isCurrent);
  const currentId = active.find((item) => item.isCurrent)?._id || null;

  const refreshed = appointments.map((item) => {
    if (item.status !== 'approved' && !item.isCurrent) {
      return item;
    }

    const position = active.findIndex((candidate) => String(candidate._id) === String(item._id)) + 1;
    return {
      ...item,
      queuePosition: position > 0 ? position : 0,
      isCurrent: currentId ? String(item._id) === String(currentId) : false,
    };
  });

  if (usingMongo()) {
    await Promise.all(
      refreshed.map((item) => Appointment.findByIdAndUpdate(item._id, { queuePosition: item.queuePosition, isCurrent: item.isCurrent }))
    );
    return refreshed;
  }

  memoryStore.appointments = memoryStore.appointments.map((item) => {
    const updated = refreshed.find((entry) => String(entry._id) === String(item._id));
    return updated || item;
  });

  return refreshed;
};

module.exports = {
  usingMongo,
  toPlain,
  normalizeDate,
  buildUserResponse,
  findOneByEmail,
  createUser,
  findUserById,
  updateUserById,
  listDoctors,
  findDoctorById,
  findPatientById,
  createAppointment,
  getAppointmentById,
  updateAppointmentById,
  deleteAppointmentById,
  listAppointments,
  getAllAppointments,
  getAppointmentsForDoctorDate,
  getAppointmentsForPatient,
  seedMemoryStore,
  clearMemoryStore,
  getQueueForDoctor,
  recomputeQueuePositions,
  memoryStore,
};
