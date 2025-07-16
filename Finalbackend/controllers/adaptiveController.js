const mongoose = require("mongoose");
const Recommendation = require("../models/recommendation");
const Attempt = require("../models/attemptModel");

// 🎯 Allowed emotion values from schema
const validEmotions = ['happy', 'sad', 'neutral', 'angry', 'surprised', 'disgusted', 'fearful'];

// 🎯 Assign scores to each emotion
const getEmotionScore = (emotion) => {
  const scores = {
    happy: 5,
    surprised: 4,
    neutral: 3,
    fearful: 2,
    sad: 1,
    angry: 1,
    disgusted: 1,
  };
  return scores[emotion] || 3; // fallback for unknown or unlisted
};

// 🎯 Assign scores based on response time
const getResponseTimeScore = (time) => {
  if (time <= 15) return 5;
  if (time <= 30) return 3;
  return 1;
};

// 📦 Main adaptive logic controller
const getNextDifficulty = async (req, res) => {
  const { user_id, timeTaken, emotion, isCorrect, difficulty } = req.body;

  console.log("📥 Received attempt:");
  console.log("  - User:", user_id);
  console.log("  - Prev Level:", difficulty);
  console.log("  - Correct:", isCorrect);
  console.log("  - Emotion:", emotion);
  console.log("  - Time:", timeTaken);

  // ✅ Validate user_id
  if (!mongoose.Types.ObjectId.isValid(user_id)) {
    console.error("❌ Invalid user ID format:", user_id);
    return res.status(400).json({ message: "Invalid user ID format" });
  }

  // ✅ Fallback: sanitize emotion if invalid
  let finalEmotion = emotion;
  if (!validEmotions.includes(finalEmotion)) {
    console.warn(`⚠️ Emotion "${emotion}" is invalid. Using fallback "neutral".`);
    finalEmotion = "neutral";
  }

  let nextDifficulty = difficulty;

  try {
    const rec = await Recommendation.findOne({ user_id: new mongoose.Types.ObjectId(user_id) });
    console.log("🔍 Recommendation found:", rec);

    if (!rec) {
      nextDifficulty = "medium"; // fallback
    } else if (["easy", "medium", "hard"].includes(rec.recommendation)) {
      nextDifficulty = rec.recommendation; // therapist-set level
    } else if (rec.recommendation === "era") {
      if (!isCorrect) {
        nextDifficulty = "easy";
      } else {
        const emotionScore = getEmotionScore(finalEmotion);
        const responseTimeScore = getResponseTimeScore(timeTaken);
        const totalScore = emotionScore + responseTimeScore;

        console.log("📊 Scores — Emotion:", emotionScore, "Time:", responseTimeScore, "Total:", totalScore);

        if (totalScore >= 8) nextDifficulty = "hard";
        else if (totalScore >= 5) nextDifficulty = "medium";
        else nextDifficulty = "easy";
      }
    }

    // ✅ Save the attempt to DB
    const attempt = await Attempt.create({
      user_id: new mongoose.Types.ObjectId(user_id),
      is_correct: isCorrect,
      response_time: timeTaken,
      emotion: finalEmotion,
      difficulty,
    });

    console.log(`✅ Level changed: ${difficulty} → ${nextDifficulty}`);
    console.log("💾 Attempt saved with ID:", attempt._id);

    res.status(200).json({ nextDifficulty });
  } catch (error) {
    console.error("❌ Adaptive logic error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = { getNextDifficulty };
