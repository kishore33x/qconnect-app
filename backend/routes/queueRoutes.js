const express = require('express');
const { callNext, completeToken, getQueue } = require('../controllers/queueController');
const { authorizeRoles, protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('doctor'));
router.get('/', getQueue);
router.put('/next', callNext);
router.put('/complete', completeToken);

module.exports = router;
