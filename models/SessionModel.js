const mongoose = require('mongoose');

const SessionSchema = new mongoose.Schema({
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  learner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  skill: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Skill',
    required: true,
  },
  scheduledTime: {
    type: Date,
    required: true,
  },
  duration: { // <-- NEW FIELD
    type: Number, // Duration in minutes
    required: [true, 'Please provide a session duration.'],
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'completed', 'cancelled'],
    default: 'pending',
  },
  videoLink: {
    type: String,
  },
}, {
  timestamps: true
});

module.exports = mongoose.model('Session', SessionSchema);