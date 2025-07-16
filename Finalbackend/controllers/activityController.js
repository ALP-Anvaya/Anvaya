const ActivityControl = require('../models/activityControl');

// Map of activity keys to game/quiz IDs used in StudentDashboard
const activityKeyToId = {
  quiz1: 1,  // Word Scramble Adventure
  quiz2: 2,  // Number Adventure
  game1: 3,  // Math Ninja
  game2: 4   // Focus Master
};

// Reverse mapping to help convert ID ➜ key (optional, not used here)
const activityIdToKey = Object.entries(activityKeyToId).reduce((acc, [key, val]) => {
  acc[val] = key;
  return acc;
}, {});

const VALID_ACTIVITIES = Object.keys(activityKeyToId);

// ✅ POST: Set (enable/disable) activity status
exports.setActivityStatus = async (req, res) => {
  const { user_id, activityKey, status } = req.body;

  if (!user_id || !activityKey || typeof status !== 'boolean') {
    return res.status(400).json({ message: 'Missing or invalid fields.' });
  }

  if (!VALID_ACTIVITIES.includes(activityKey)) {
    return res.status(400).json({ message: 'Invalid activity key.' });
  }

  try {
    let control = await ActivityControl.findOne({ user_id });

    if (!control) {
      // Create a new document with default false for all, then update the selected one
      control = new ActivityControl({
        user_id,
        activities: {
          quiz1: false,
          quiz2: false,
          game1: false,
          game2: false,
          [activityKey]: status,
        }
      });
    } else {
      // Update the specific activity
      control.activities.set(activityKey, status);
    }

    await control.save();
    res.status(200).json({ message: '✅ Activity status updated successfully.' });

  } catch (err) {
    console.error('❌ Error in setActivityStatus:', err);
    res.status(500).json({ message: 'Server error while updating status.', error: err.message });
  }
};

// ✅ GET: Return list of ENABLED activity IDs (1–4) for StudentDashboard
exports.getActivityStatus = async (req, res) => {
  const { userId } = req.params;

  try {
    const control = await ActivityControl.findOne({ user_id: userId });

    if (!control) {
      return res.json({ enabled: [] }); // No activities set yet
    }

    const enabled = [];

    for (const [key, value] of control.activities.entries()) {
      if (value === true && activityKeyToId[key]) {
        enabled.push(activityKeyToId[key]); // Push corresponding ID
      }
    }

    res.json({ enabled }); // Example: { enabled: [1, 4] }

  } catch (err) {
    console.error('❌ Error in getActivityStatus:', err);
    res.status(500).json({ message: 'Error fetching activity status', error: err.message });
  }
};
