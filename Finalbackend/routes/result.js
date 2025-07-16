const express = require('express');
const router = express.Router();
const resultController = require('../controllers/resultController');

router.post('/quiz', resultController.saveQuizResult);
router.post('/game', resultController.saveGameResult);

module.exports = router;
