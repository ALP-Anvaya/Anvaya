const mongoose = require('mongoose');
const { Schema } = mongoose;

const attemptSchema = new Schema(
  {
    user_id: { 
      type: Schema.Types.ObjectId, 
      ref: 'Student', 
      required: true 
    },
    is_correct: { 
      type: Boolean, 
      required: true 
    },
    response_time: { 
      type: Number, 
      required: true,
      min: 0 
    },
    emotion: { 
      type: String, 
      enum: ['happy', 'sad', 'neutral', 'angry', 'surprised', 'disgusted', 'fearful'], 
      required: true 
    },
    difficulty: { 
      type: String, 
      enum: ['easy', 'medium', 'hard'], 
      required: true 
    }
  },
  {
    timestamps: true  // ✅ Adds createdAt and updatedAt automatically
  }
);

module.exports = mongoose.model('Attempt', attemptSchema);
