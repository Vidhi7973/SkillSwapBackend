const Skill = require('../models/SkillsModel');

// @desc    Get all skills from the database
// @route   GET /api/skills
const getSkills = async (req, res, next) => {
  try {
    const skills = await Skill.find({});
    res.json(skills);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new skill
// @route   POST /api/skills
const createSkill = async (req, res, next) => {
  const { name, category, description } = req.body;

  try {
    if (!name || !category) {
      res.status(400);
      throw new Error('Please provide a name and category for the skill');
    }

    // Check if skill already exists (case-insensitive)
    const skillExists = await Skill.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });

    if (skillExists) {
      res.status(400);
      throw new Error('Skill already exists');
    }

    const skill = new Skill({
      name,
      category,
      description,
    });

    const createdSkill = await skill.save();
    res.status(201).json(createdSkill);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSkills,
  createSkill,
};