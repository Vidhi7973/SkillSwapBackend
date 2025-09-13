const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/UserModel');
const Review = require('../models/ReviewModel');

// Helper function to generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// --- Controller Functions ---

// @desc    Register a new user
const registerUser = async (req, res, next) => {
  const { name, email, password } = req.body;

  try {
    // Validation
    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Please include all fields');
    }

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      res.status(400);
      throw new Error('User already exists');
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
      });
    } else {
      res.status(400);
      throw new Error('Invalid user data');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Login a user
const loginUser = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    // Find user by email
    const user = await User.findOne({ email }).select('+password');

    // Check if user exists and password matches
    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
      });
    } else {
      res.status(401);
      throw new Error('Invalid email or password');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user data
const getMe = async (req, res, next) => {
  try {
    // We re-fetch the user from the DB using the id from the token (req.user)
    // and populate the skill fields to get their full details.
    const user = await User.findById(req.user.id)
      .populate('skillsToTeach')
      .populate('skillsToLearn');

    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (user) {
      user.name = req.body.name || user.name;
      // The request body should send the full arrays of skill IDs
      if (req.body.skillsToTeach) {
        user.skillsToTeach = req.body.skillsToTeach;
      }
      if (req.body.skillsToLearn) {
        user.skillsToLearn = req.body.skillsToLearn;
      }
      // Add other fields like bio, etc. here later

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        skillsToTeach: updatedUser.skillsToTeach,
        skillsToLearn: updatedUser.skillsToLearn,
      });
    } else {
      res.status(404);
      throw new Error('User not found');
    }
  } catch (error) {
    next(error);
  }
};
const getAllUsers = async (req, res, next) => {
  try {
    // Build a filter object based on query parameters
    const filter = {};
    
    // Check if the request includes a query for a skill to teach
    // e.g., /api/users?teaches=642b1d9e1f3c5a7e8b9d0f1a
    if (req.query.teaches) {
      filter.skillsToTeach = req.query.teaches;
    }

    // We can add more filters here later, e.g., for skills to learn
    // if (req.query.learns) { ... }

    const users = await User.find(filter)
      .populate('skillsToTeach', 'name category') // Populate skill details
      .populate('skillsToLearn', 'name category')
      .select('-password')
      .lean(); // Use lean so we can attach avgRating easily

    // Aggregate average ratings for the returned users
    const userIds = users.map(u => u._id);
    const ratings = await Review.aggregate([
      { $match: { reviewee: { $in: userIds } } },
      { $group: { _id: '$reviewee', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } }
    ]);
    const ratingMap = new Map(ratings.map(r => [String(r._id), { avgRating: r.avgRating, count: r.count }]));

    const usersWithRatings = users.map(u => {
      const hit = ratingMap.get(String(u._id));
      return { ...u, avgRating: hit ? Number(hit.avgRating.toFixed(2)) : null, ratingCount: hit ? hit.count : 0 };
    });

    res.json(usersWithRatings);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  updateUserProfile,
  getAllUsers,
};
