// models/GameResult.js

const mongoose = require('mongoose');

const gameResultSchema = new mongoose.Schema(
  {
    student_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student', // Optional: use only if populated elsewhere
      required: true,
      index: true, // Improves lookup performance
    },
    gameName: {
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
      type: Number, // In seconds
      default: 0,
    },
    date: {
      type: Date,
      default: () => new Date(), // Ensures fresh Date object on creation
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt fields
  }
);

module.exports = mongoose.model('GameResult', gameResultSchema);
