const express = require('express');
const {
  getCurrentUser,
  getDoctors,
  loginDoctor,
  loginPatient,
  registerDoctor,
  registerPatient,
  updateProfile,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/doctors', getDoctors);
router.post('/patient/register', registerPatient);
router.post('/patient/login', loginPatient);
router.post('/doctor/register', registerDoctor);
router.post('/doctor/login', loginDoctor);
router.get('/me', protect, getCurrentUser);
router.put('/me', protect, updateProfile);

module.exports = router;
