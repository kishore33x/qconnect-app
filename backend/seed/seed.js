const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const {
  clearMemoryStore,
  createAppointment,
  createUser,
  findOneByEmail,
  memoryStore,
  normalizeDate,
  seedMemoryStore,
  usingMongo,
} = require('../services/store');

const basePassword = 'Password123!';

const doctorSeedData = [
  { name: 'Dr. Asha Mehta', specialization: 'General Medicine', email: 'asha.mehta@qconnect.health', phone: '9876543210' },
  { name: 'Dr. Imran Khan', specialization: 'Pediatrics', email: 'imran.khan@qconnect.health', phone: '9876543211' },
  { name: 'Dr. Neha Sharma', specialization: 'Cardiology', email: 'neha.sharma@qconnect.health', phone: '9876543212' },
];

const patientSeedData = [
  { name: 'Arjun Rao', email: 'arjun.rao@qconnect.health', phone: '9000000001' },
  { name: 'Priya Nair', email: 'priya.nair@qconnect.health', phone: '9000000002' },
  { name: 'Sanjay Verma', email: 'sanjay.verma@qconnect.health', phone: '9000000003' },
  { name: 'Meera Iyer', email: 'meera.iyer@qconnect.health', phone: '9000000004' },
  { name: 'Rahul Joshi', email: 'rahul.joshi@qconnect.health', phone: '9000000005' },
  { name: 'Farah Ahmed', email: 'farah.ahmed@qconnect.health', phone: '9000000006' },
  { name: 'Vikram Singh', email: 'vikram.singh@qconnect.health', phone: '9000000007' },
  { name: 'Ananya Bose', email: 'ananya.bose@qconnect.health', phone: '9000000008' },
  { name: 'Kabir Patel', email: 'kabir.patel@qconnect.health', phone: '9000000009' },
  { name: 'Nisha Gupta', email: 'nisha.gupta@qconnect.health', phone: '9000000010' },
];

const buildDate = (offsetDays) => new Date(Date.now() + offsetDays * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

const appointmentSeedBlueprints = [
  { patientIndex: 0, doctorIndex: 0, offset: 0, status: 'approved' },
  { patientIndex: 1, doctorIndex: 0, offset: 0, status: 'pending' },
  { patientIndex: 2, doctorIndex: 0, offset: 0, status: 'completed' },
  { patientIndex: 3, doctorIndex: 1, offset: 0, status: 'approved' },
  { patientIndex: 4, doctorIndex: 1, offset: 0, status: 'pending' },
  { patientIndex: 5, doctorIndex: 1, offset: 0, status: 'completed' },
  { patientIndex: 6, doctorIndex: 2, offset: 0, status: 'approved' },
  { patientIndex: 7, doctorIndex: 2, offset: 0, status: 'rejected' },
  { patientIndex: 8, doctorIndex: 2, offset: 0, status: 'pending' },
  { patientIndex: 9, doctorIndex: 0, offset: 1, status: 'pending' },
  { patientIndex: 0, doctorIndex: 1, offset: 1, status: 'approved' },
  { patientIndex: 1, doctorIndex: 2, offset: 1, status: 'approved' },
  { patientIndex: 2, doctorIndex: 0, offset: -1, status: 'completed' },
  { patientIndex: 3, doctorIndex: 1, offset: -1, status: 'rejected' },
  { patientIndex: 4, doctorIndex: 2, offset: -1, status: 'completed' },
];

const seedMongo = async () => {
  await Promise.all([Patient.deleteMany({}), Doctor.deleteMany({}), Appointment.deleteMany({})]);

  const hashedPassword = await bcrypt.hash(basePassword, 10);

  const doctors = await Doctor.insertMany(
    doctorSeedData.map((doctor) => ({
      ...doctor,
      password: hashedPassword,
      availability: true,
    }))
  );

  const patients = await Patient.insertMany(
    patientSeedData.map((patient) => ({
      ...patient,
      password: hashedPassword,
    }))
  );

  const appointments = [];
  for (let index = 0; index < appointmentSeedBlueprints.length; index += 1) {
    const blueprint = appointmentSeedBlueprints[index];
    const doctor = doctors[blueprint.doctorIndex];
    const patient = patients[blueprint.patientIndex];
    const appointmentDate = buildDate(blueprint.offset);
    const sameDayAppointments = appointments.filter(
      (item) => String(item.doctorId) === String(doctor._id) && item.appointmentDate === appointmentDate
    );

    appointments.push({
      patientId: patient._id,
      doctorId: doctor._id,
      appointmentDate,
      tokenNumber: sameDayAppointments.length + 1,
      queuePosition: blueprint.status === 'approved' ? sameDayAppointments.filter((item) => item.status === 'approved').length + 1 : 0,
      status: blueprint.status,
      reason: 'Routine consultation',
      notes: blueprint.status === 'completed' ? 'Consultation completed' : '',
      cancelledBy: blueprint.status === 'rejected' ? 'patient' : '',
      calledAt: blueprint.status === 'approved' ? new Date().toISOString() : null,
      isCurrent: blueprint.status === 'approved' && sameDayAppointments.filter((item) => item.status === 'approved').length === 0,
    });
  }

  await Appointment.insertMany(appointments);
};

const seedMemory = async () => {
  clearMemoryStore();
  const hashedPassword = await bcrypt.hash(basePassword, 10);

  const doctors = [];
  for (const doctor of doctorSeedData) {
    doctors.push(
      await createUser('doctor', {
        ...doctor,
        password: hashedPassword,
        availability: true,
      })
    );
  }

  const patients = [];
  for (const patient of patientSeedData) {
    patients.push(
      await createUser('patient', {
        ...patient,
        password: hashedPassword,
      })
    );
  }

  const appointments = [];
  for (const blueprint of appointmentSeedBlueprints) {
    const doctor = doctors[blueprint.doctorIndex];
    const patient = patients[blueprint.patientIndex];
    const appointmentDate = buildDate(blueprint.offset);
    const sameDayAppointments = appointments.filter(
      (item) => String(item.doctorId) === String(doctor._id) && item.appointmentDate === appointmentDate
    );

    appointments.push(
      await createAppointment({
        patientId: patient._id,
        doctorId: doctor._id,
        appointmentDate,
        tokenNumber: sameDayAppointments.length + 1,
        queuePosition: blueprint.status === 'approved' ? sameDayAppointments.filter((item) => item.status === 'approved').length + 1 : 0,
        status: blueprint.status,
        reason: 'Routine consultation',
        notes: blueprint.status === 'completed' ? 'Consultation completed' : '',
        cancelledBy: blueprint.status === 'rejected' ? 'patient' : '',
        calledAt: blueprint.status === 'approved' ? new Date().toISOString() : null,
        isCurrent: blueprint.status === 'approved' && sameDayAppointments.filter((item) => item.status === 'approved').length === 0,
      })
    );
  }

  await seedMemoryStore({
    patients,
    doctors,
    appointments,
  });
};

const seedDatabase = async () => {
  try {
    if (usingMongo()) {
      await seedMongo();
      console.log('MongoDB seeded with demo data');
    } else {
      await seedMemory();
      console.log('Memory store seeded with demo data');
    }
  } catch (error) {
    console.error('Seed failed:', error.message);
  }
};

if (require.main === module) {
  require('dotenv').config();
  const connectDB = require('../config/db');

  (async () => {
    await connectDB();
    await seedDatabase();
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
    }
    process.exit(0);
  })();
}

module.exports = { seedDatabase };
