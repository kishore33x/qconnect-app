const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const {
  buildUserResponse,
  createUser,
  findOneByEmail,
  findUserById,
  listDoctors,
  updateUserById,
  toPlain,
} = require('../services/store');

const createToken = (user, role) =>
  jwt.sign(
    {
      id: String(user._id || user.id),
      role,
      name: user.name,
      email: user.email,
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

const validateBaseFields = (payload, requiredFields) => {
  const missing = requiredFields.filter((field) => !payload[field] || String(payload[field]).trim() === '');
  return missing;
};

const registerUser = (role) =>
  asyncHandler(async (req, res) => {
    const requiredFields = role === 'patient' ? ['name', 'email', 'password', 'phone'] : ['name', 'specialization', 'email', 'password'];
    const missing = validateBaseFields(req.body, requiredFields);

    if (missing.length > 0) {
      return res.status(400).json({ message: `Missing required fields: ${missing.join(', ')}` });
    }

    const { name, email, password, phone = '', specialization = '', availability = true } = req.body;
    const normalizedEmail = String(email).toLowerCase().trim();
    const existing = await findOneByEmail(role, normalizedEmail);

    if (existing) {
      return res.status(400).json({ message: `${role === 'patient' ? 'Patient' : 'Doctor'} already exists` });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const payload = {
      name: String(name).trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: String(phone || '').trim(),
      specialization: String(specialization || '').trim(),
      availability,
    };

    const created = await createUser(role, payload);
    const token = createToken(created, role);

    res.status(201).json({
      message: `${role === 'patient' ? 'Patient' : 'Doctor'} registered successfully`,
      token,
      user: buildUserResponse(created, role),
    });
  });

const loginUser = (role) =>
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await findOneByEmail(role, String(email).toLowerCase().trim());
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = createToken(user, role);

    res.json({
      message: `${role === 'patient' ? 'Patient' : 'Doctor'} login successful`,
      token,
      user: buildUserResponse(user, role),
    });
  });

const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await findUserById(req.user.role, req.user.id);

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  res.json({
    user: buildUserResponse(user, req.user.role),
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const role = req.user.role;
  const updates = {};

  if (req.body.name) {
    updates.name = String(req.body.name).trim();
  }

  if (role === 'patient' && req.body.phone) {
    updates.phone = String(req.body.phone).trim();
  }

  if (role === 'doctor') {
    if (req.body.specialization) {
      updates.specialization = String(req.body.specialization).trim();
    }

    if (typeof req.body.availability === 'boolean') {
      updates.availability = req.body.availability;
    }

    if (req.body.phone) {
      updates.phone = String(req.body.phone).trim();
    }
  }

  const updated = await updateUserById(role, req.user.id, updates);

  if (!updated) {
    return res.status(404).json({ message: 'User not found' });
  }

  res.json({
    message: 'Profile updated successfully',
    user: buildUserResponse(updated, role),
  });
});

const getDoctors = asyncHandler(async (req, res) => {
  const doctors = await listDoctors();
  res.json({
    doctors: doctors.map((doctor) => {
      const plain = toPlain(doctor);
      delete plain.password;
      return plain;
    }),
  });
});

module.exports = {
  registerPatient: registerUser('patient'),
  loginPatient: loginUser('patient'),
  registerDoctor: registerUser('doctor'),
  loginDoctor: loginUser('doctor'),
  getCurrentUser,
  updateProfile,
  getDoctors,
};
