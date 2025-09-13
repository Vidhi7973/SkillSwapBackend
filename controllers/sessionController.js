const Session = require('../models/SessionModel');
const User = require('../models/UserModel');
const Skill = require('../models/SkillsModel');
// const SkillSchema = require("../models/SkillModel")

// @desc    Request a new session
// @route   POST /api/sessions
const requestSession = async (req, res, next) => {
  const { teacherId, skillId, scheduledTime, duration } = req.body; // <-- Add duration
  const learnerId = req.user.id;

  try {
    // Validation
    if (!teacherId || !skillId || !scheduledTime || !duration) { // <-- Add duration check
      res.status(400);
      throw new Error('Please provide teacher, skill, a scheduled time, and a duration.');
    }

    const teacher = await User.findById(teacherId);
    const skill = await Skill.findById(skillId);
    if (!teacher || !skill) {
      res.status(404);
      throw new Error('Teacher or Skill not found.');
    }

    // Create the session
    const session = await Session.create({
      teacher: teacherId,
      learner: learnerId,
      skill: skillId,
      scheduledTime,
      duration, // <-- Add duration to the created object
      status: 'pending',
    });

    res.status(201).json(session);
  } catch (error) {
    next(error);
  }
};

// @desc    Get my sessions (as learner or teacher)
// @route   GET /api/sessions/my
const getMySessions = async (req, res, next) => {
  try {
    const sessions = await Session.find({
      $or: [{ teacher: req.user.id }, { learner: req.user.id }],
    })
      .populate('teacher', 'name email') // Populate with teacher's name and email
      .populate('learner', 'name email') // Populate with learner's name and email
      .populate('skill', 'name category'); // Populate with skill's name and category

    res.json(sessions);
  } catch (error) {
    next(error);
  }
};

// @desc    Update session status (e.g., confirm, cancel)
// @route   PUT /api/sessions/:id
const updateSessionStatus = async (req, res, next) => {
  const { status } = req.body;
  const sessionId = req.params.id;
  const userId = req.user.id;

  try {
    const session = await Session.findById(sessionId);

    if (!session) {
      res.status(404);
      throw new Error('Session not found');
    }

    // Only the teacher can confirm or cancel a session
    // Both can mark as complete, but we'll simplify for now: only teacher confirms completion
    if (session.teacher.toString() !== userId) {
      res.status(401);
      throw new Error('User not authorized to update this session');
    }
    
    // Validate the status
    const allowedStatusUpdates = ['confirmed', 'completed', 'cancelled'];
    if (!allowedStatusUpdates.includes(status)) {
        res.status(400);
        throw new Error('Invalid status update.');
    }

    // If marking as completed, ensure the session end time has passed
    if (status === 'completed') {
      const endTime = new Date(session.scheduledTime).getTime() + (session.duration * 60000);
      if (Date.now() < endTime) {
        res.status(400);
        throw new Error('Session cannot be marked as completed before it ends.');
      }
    }

    session.status = status;
    
    // Later, when a session is 'completed', we can award SkillCoins here.

    const updatedSession = await session.save();
    res.json(updatedSession);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  requestSession,
  getMySessions,
  updateSessionStatus,
};
