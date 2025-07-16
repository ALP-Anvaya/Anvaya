// /routes/activity.js

const express = require('express');
const router = express.Router();
const activityController = require('../controllers/activityController');

// ✅ POST: Set activity status for a student
// @route   POST /api/activity/set-status
// @body    { user_id, activityKey, status (boolean) }
// @access  Therapist/Admin
router.post('/set-status', activityController.setActivityStatus);

// ✅ GET: Get enabled activity IDs for a student
// @route   GET /api/activity/status/:userId
// @returns { enabled: [1, 4] } (corresponds to mapped activity IDs)
router.get('/status/:userId', activityController.getActivityStatus);

module.exports = router;
