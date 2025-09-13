const express = require('express');
const router = express.Router();
const {
  requestSession,
  getMySessions,
  updateSessionStatus,
} = require('../controllers/sessionController');
const { protect } = require('../middleware/authMiddleware');

// All session routes are protected
router.use(protect);

// @route   POST /api/sessions
// @desc    Request a new learning session
router.route('/').post(requestSession);

// @route   GET /api/sessions/my
// @desc    Get all sessions for the logged-in user
router.route('/my').get(getMySessions);

// @route   PUT /api/sessions/:id
// @desc    Update a session (confirm, cancel, complete)
router.route('/:id').put(updateSessionStatus);

module.exports = router;
