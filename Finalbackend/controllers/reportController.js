const Attempt = require('../models/attemptModel');
const QuizResult = require('../models/QuizResult');
const GameResult = require('../models/GameResult');
const mongoose = require('mongoose');

// Utility to format date to YYYY-MM-DD
const formatDate = (date) => new Date(date).toISOString().split('T')[0];

// Emotional report by student ID
const getEmotionalReportByStudentId = async (req, res) => {
  try {
    const studentId = req.params.studentId;
    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({ message: 'Invalid student ID' });
    }

    const attempts = await Attempt.find({ user_id: studentId });

    const emotionCountsByDate = {};
    attempts.forEach((attempt) => {
      const date = formatDate(attempt._id.getTimestamp());
      if (!emotionCountsByDate[date]) {
        emotionCountsByDate[date] = {
          happy: 0, sad: 0, neutral: 0,
          angry: 0, surprised: 0,
          disgusted: 0, fearful: 0,
          total: 0
        };
      }
      if (attempt.emotion && emotionCountsByDate[date][attempt.emotion] !== undefined) {
        emotionCountsByDate[date][attempt.emotion]++;
      }
      emotionCountsByDate[date].total++;
    });

    const quizResults = await QuizResult.find({ student_id: studentId });
    const gameResults = await GameResult.find({ student_id: studentId });

    const quizScoresByDate = {};
    quizResults.forEach((quiz) => {
      const date = formatDate(quiz.date);
      quizScoresByDate[date] = quiz.score;
    });

    const gameScoresByDate = {};
    gameResults.forEach((game) => {
      const date = formatDate(game.date);
      gameScoresByDate[date] = game.score;
    });

    const allDates = Array.from(new Set([
      ...Object.keys(emotionCountsByDate),
      ...Object.keys(quizScoresByDate),
      ...Object.keys(gameScoresByDate),
    ])).sort();

    const result = allDates.map((date) => {
      const emotions = emotionCountsByDate[date] || {};
      const mostCommonEmotion = Object.keys(emotions)
        .filter(e => e !== 'total')
        .reduce((a, b) => (emotions[a] > emotions[b] ? a : b), 'neutral');

      return {
        date,
        emotion: mostCommonEmotion,
        quizScore: quizScoresByDate[date] || 0,
        gameScore: gameScoresByDate[date] || 0,
      };
    });

    res.status(200).json(result);

  } catch (err) {
    console.error('Error fetching report:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Average Score & Time Spent stats
const getPerformanceStatsByStudentId = async (req, res) => {
  try {
    const studentId = req.params.studentId;
    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({ message: 'Invalid student ID' });
    }

    const quizResults = await QuizResult.find({ student_id: studentId });
    const gameResults = await GameResult.find({ student_id: studentId });

    let totalScore = 0;
    let totalTime = 0;
    const totalEntries = quizResults.length + gameResults.length;

    quizResults.forEach((quiz) => {
      totalScore += quiz.score || 0;
      totalTime += quiz.timeTaken || 0;
    });

    gameResults.forEach((game) => {
      totalScore += game.score || 0;
      totalTime += game.timeTaken || 0;
    });

    const averageScore = totalEntries > 0 ? (totalScore / totalEntries).toFixed(2) : 0;
    const totalTimeInMinutes = Math.floor(totalTime / 60);
    const hours = Math.floor(totalTimeInMinutes / 60);
    const minutes = totalTimeInMinutes % 60;

    res.status(200).json({
      averageScore: Number(averageScore),
      timeSpent: `${hours}h ${minutes}m`,
      totalSeconds: totalTime
    });

  } catch (err) {
    console.error('Error fetching stats:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// 🎯 Game & Quiz Performance for last 30 days per game/quiz
const getGameQuizPerformanceByStudentId = async (req, res) => {
  try {
    const studentId = req.params.studentId;
    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({ message: 'Invalid student ID' });
    }

    const now = new Date();
    const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Fix: Use `new` when constructing ObjectId
    const quizAgg = await QuizResult.aggregate([
      {
        $match: {
          student_id: new mongoose.Types.ObjectId(studentId),
          date: { $gte: last30Days }
        }
      },
      {
        $group: {
          _id: '$quizName',
          avgScore: { $avg: '$score' },
          totalPlays: { $sum: 1 },
          totalTime: { $sum: '$timeTaken' }
        }
      }
    ]);

    const gameAgg = await GameResult.aggregate([
      {
        $match: {
          student_id: new mongoose.Types.ObjectId(studentId),
          date: { $gte: last30Days }
        }
      },
      {
        $group: {
          _id: '$gameName',
          avgScore: { $avg: '$score' },
          totalPlays: { $sum: 1 },
          totalTime: { $sum: '$timeTaken' }
        }
      }
    ]);

    const quizPerformance = quizAgg.map(item => ({
      name: item._id || 'Unnamed Quiz',
      averageScore: parseFloat(item.avgScore.toFixed(2)),
      totalPlays: item.totalPlays,
      totalTime: item.totalTime
    }));

    const gamePerformance = gameAgg.map(item => ({
      name: item._id || 'Unnamed Game',
      averageScore: parseFloat(item.avgScore.toFixed(2)),
      totalPlays: item.totalPlays,
      totalTime: item.totalTime
    }));

    res.status(200).json({
      quizPerformance,
      gamePerformance
    });

  } catch (err) {
    console.error('Error fetching game/quiz performance:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  getEmotionalReportByStudentId,
  getPerformanceStatsByStudentId,
  getGameQuizPerformanceByStudentId,
};
