const express = require('express');
const router = express.Router();
const Attempt = require('../models/attemptModel');  // adjust path if needed

// Allowed emotion values (from your schema)
const validEmotions = ['happy', 'sad', 'neutral', 'angry', 'surprised', 'disgusted', 'fearful'];

// POST /api/attempts - Save a new attempt
router.post('/', async (req, res) => {
  try {
    let { user_id, is_correct, response_time, emotion, difficulty } = req.body;

    // 🧠 Sanitize emotion if invalid
    if (!validEmotions.includes(emotion)) {
      console.warn(`⚠️ Invalid emotion "${emotion}" received, defaulting to "neutral".`);
      emotion = 'neutral';
    }

    const attempt = new Attempt({
      user_id,
      is_correct,
      response_time,
      emotion,
      difficulty,
    });

    await attempt.save();
    res.status(201).json({ message: 'Attempt saved successfully' });
  } catch (error) {
    console.error('Error saving attempt:', error);
    res.status(500).json({ error: 'Failed to save attempt' });
  }
});

module.exports = router;