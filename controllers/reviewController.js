const Review = require('../models/ReviewModel');
const Session = require('../models/SessionModel');

// @desc    Create a new review
// @route   POST /api/reviews
const createReview = async (req, res, next) => {
  const { sessionId, rating, comment } = req.body;
  const reviewerId = req.user.id; // The logged-in user is the reviewer

  try {
    // Check for required fields
    if (!sessionId || !rating) {
      res.status(400);
      throw new Error('Session ID and rating are required.');
    }

    const session = await Session.findById(sessionId);

    // 1. Check if the session exists
    if (!session) {
      res.status(404);
      throw new Error('Session not found.');
    }

    // 2. Check if the session is completed
    if (session.status !== 'completed') {
      res.status(400);
      throw new Error('Cannot review a session that is not completed.');
    }

    // 3. Check if the reviewer was the learner in the session
    if (session.learner.toString() !== reviewerId) {
      res.status(401);
      throw new Error('You can only review sessions you participated in as a learner.');
    }
    
    // 4. Check if this session has already been reviewed by this user
    const existingReview = await Review.findOne({ session: sessionId, reviewer: reviewerId });
    if (existingReview) {
        res.status(400);
        throw new Error('You have already reviewed this session.');
    }

    // Create the review
    const review = await Review.create({
      reviewer: reviewerId,
      reviewee: session.teacher, // The person being reviewed is the teacher
      session: sessionId,
      rating,
      comment,
    });

    res.status(201).json(review);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all reviews for a specific user
// @route   GET /api/reviews/user/:userId
const getUserReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ reviewee: req.params.userId })
      .populate('reviewer', 'name') // Show the name of the person who wrote the review
      .populate('session', 'scheduledTime')
      .populate({
          path: 'session',
          populate: {
              path: 'skill',
              model: 'Skill',
              select: 'name'
          }
      });

    res.json(reviews);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReview,
  getUserReviews,
};
