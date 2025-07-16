const mongoose = require('mongoose');

const activityControlSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
      unique: true,   // Ensures one activity control per student
      index: true     // Makes query by user_id fast
    },

    // 🧠 Dynamic activity mapping using Map
    activities: {
      type: Map,
      of: Boolean,
      default: () => ({
        quiz1: false,
        quiz2: false,
        game1: false,
        game2: false
      })
    }
  },
  {
    timestamps: true // Automatically creates createdAt & updatedAt
  }
);

// ✅ Optional: Add a static method (optional, not required now)
activityControlSchema.statics.getDefaultActivities = function () {
  return {
    quiz1: false,
    quiz2: false,
    game1: false,
    game2: false
  };
};

module.exports = mongoose.model('ActivityControl', activityControlSchema);
