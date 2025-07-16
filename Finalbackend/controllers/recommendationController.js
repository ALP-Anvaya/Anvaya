// controllers/recommendationController.js
const Recommendation = require('../models/recommendation');

// 📥 Save or update recommendation
const saveRecommendation = async (req, res) => {
  const { user_id, recommendation, notes } = req.body;

  if (!user_id || !recommendation) {
    return res.status(400).json({ error: 'User ID and recommendation are required' });
  }

  try {
    const updated = await Recommendation.findOneAndUpdate(
      { user_id },
      { recommendation, notes },
      { new: true, upsert: true }
    );
    res.status(200).json(updated);
  } catch (err) {
    console.error('Error saving recommendation:', err);
    res.status(500).json({ error: 'Server error while saving recommendation' });
  }
};

// 📤 Get latest recommendation
const getRecommendationByUserId = async (req, res) => {
  try {
    const rec = await Recommendation.findOne({ user_id: req.params.userId });
    if (!rec) return res.status(404).json({ message: 'No recommendation found' });
    res.status(200).json(rec);
  } catch (err) {
    console.error('Error fetching recommendation:', err);
    res.status(500).json({ error: 'Server error while fetching recommendation' });
  }
};

module.exports = {
  saveRecommendation,
  getRecommendationByUserId
};
