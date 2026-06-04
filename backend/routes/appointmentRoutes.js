const express = require('express');
const {
  createNewAppointment,
  getAppointment,
  listAppointments,
  removeAppointment,
  updateAppointment,
} = require('../controllers/appointmentController');
const { authorizeRoles, protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.post('/', authorizeRoles('patient'), createNewAppointment);
router.get('/', listAppointments);
router.get('/:id', getAppointment);
router.put('/:id', updateAppointment);
router.delete('/:id', removeAppointment);

module.exports = router;
