// routes/report.js

const express = require('express');
const router = express.Router();

// 📦 Controllers
const {
  getEmotionalReportByStudentId,
  getPerformanceStatsByStudentId,
  getGameQuizPerformanceByStudentId,
} = require('../controllers/reportController');

// 📊 Emotional analysis chart data
router.get('/emotion/:studentId', getEmotionalReportByStudentId);

// 📈 Average score + time spent
router.get('/stats/:studentId', getPerformanceStatsByStudentId);

// 🎮 Detailed game & quiz performance last 30 days
router.get('/performance/:studentId', getGameQuizPerformanceByStudentId);

module.exports = router;
