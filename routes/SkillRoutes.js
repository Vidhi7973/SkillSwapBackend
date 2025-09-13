const express = require('express');
const router = express.Router();
const { getSkills, createSkill } = require('../controllers/skillControlller');
const { protect } = require('../middleware/authMiddleware');

// @route   GET /api/skills
// @desc    Get all skills
// @access  Public
router.route('/').get(getSkills);

// @route   POST /api/skills
// @desc    Create a new skill
// @access  Private (only logged-in users can add skills)
router.route('/').post(protect, createSkill);

module.exports = router;


// ------------------- FILE: controllers/skillController.js (CORRECTED) -------------------
// This file contains the logic for creating and retrieving skills.

// CORRECTED LINE: The model is imported from 'SkillModel', not 'Skill'.
