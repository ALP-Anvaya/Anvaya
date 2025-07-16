const express = require("express");
const router = express.Router();
const { getNextDifficulty } = require("../controllers/adaptiveController");

// POST /submit-attempt → runs adaptive logic
router.post("/submit-attempt", getNextDifficulty);

module.exports = router;
