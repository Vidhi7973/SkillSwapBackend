const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getMe,
  updateUserProfile,
  getAllUsers // Import the new controller
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

// Support RESTful create: POST /api/users, and list: GET /api/users
router.route('/')
  .get(getAllUsers)
  .post(registerUser);

// Back-compat explicit routes
router.post('/register', registerUser);
router.post('/login', loginUser);

// The '/me' route now gets the user profile, and the new '/profile' route updates it.
router.route('/me').get(protect, getMe);
router.route('/profile').put(protect, updateUserProfile);

module.exports = router;