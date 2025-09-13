const express = require('express');
const router = express.Router();
const {
  createReview,
  getUserReviews,
} = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

// @route   POST /api/reviews
// @desc    Create a new review for a session
// @access  Private
router.route('/').post(protect, createReview);

// @route   GET /api/reviews/user/:userId
// @desc    Get all reviews for a specific user
// @access  Public
router.route('/user/:userId').get(getUserReviews);

module.exports = router;