// models/QuizResult.js

const mongoose = require('mongoose');

const quizResultSchema = new mongoose.Schema(
  {
    student_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
      index: true, // Optimizes query filtering by student
    },
    quizName: {
      type: String,
      required: true,
      trim: true,
    },
    score: {
      type: Number,
      required: true,
      min: 0,
    },
    timeTaken: {
      type: Number, // in seconds
      default: 0,
    },
    date: {
      type: Date,
      default: () => new Date(), // safer for timezone consistency
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt
  }
);

module.exports = mongoose.model('QuizResult', quizResultSchema);
