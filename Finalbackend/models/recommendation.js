// models/recommendation.js
const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true,
    unique: true // one per student
  },
  recommendation: {
    type: String,
    enum: ['easy', 'medium', 'hard', 'era'],
    required: true
  },
  notes: {
    type: String,
    default: ''
  }
});

module.exports = mongoose.model('Recommendation', recommendationSchema);
