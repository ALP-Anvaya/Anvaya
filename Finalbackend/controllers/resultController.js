const QuizResult = require('../models/QuizResult');
const GameResult = require('../models/GameResult');

// ✅ Save Quiz Result
exports.saveQuizResult = async (req, res) => {
  try {
    const { student_id, quizName, score, timeTaken } = req.body;

    // Strict validation: 0 score is valid
    if (!student_id || !quizName || typeof score !== 'number') {
      return res.status(400).json({ message: 'Missing or invalid fields in quiz result.' });
    }

    const newQuizResult = new QuizResult({
      student_id,
      quizName,
      score,
      timeTaken: timeTaken || 0
    });

    await newQuizResult.save();
    res.status(201).json({ message: '✅ Quiz result saved successfully.' });
  } catch (err) {
    console.error('❌ Error saving quiz result:', err);
    res.status(500).json({ message: 'Server error while saving quiz result.' });
  }
};

// ✅ Save Game Result
exports.saveGameResult = async (req, res) => {
  try {
    const { student_id, gameName, score, timeTaken } = req.body;

    // Strict validation: score must be a number
    if (!student_id || !gameName || typeof score !== 'number') {
      return res.status(400).json({ message: 'Missing or invalid fields in game result.' });
    }

    const newGameResult = new GameResult({
      student_id,
      gameName,
      score,
      timeTaken: timeTaken || 0
    });

    await newGameResult.save();
    res.status(201).json({ message: '✅ Game result saved successfully.' });
  } catch (err) {
    console.error('❌ Error saving game result:', err);
    res.status(500).json({ message: 'Server error while saving game result.' });
  }
};
