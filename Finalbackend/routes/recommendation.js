// routes/recommendation.js
const express = require('express');
const router = express.Router();

const {
  saveRecommendation,
  getRecommendationByUserId
} = require('../controllers/recommendationController');

// POST /api/recommendation/save
router.post('/save', saveRecommendation);

// GET /api/recommendation/:userId
router.get('/:userId', getRecommendationByUserId);

module.exports = router;
