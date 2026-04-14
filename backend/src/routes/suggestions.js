const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getTodayMeals, getGoals } = require('../services/dataStore');
const { getMealSuggestion } = require('../services/vertexService');

/**
 * GET /api/v1/suggestions
 * Get AI-powered meal suggestion based on today's intake vs goals
 */
router.get('/', auth, async (req, res) => {
  try {
    const meals = await getTodayMeals(req.uid);
    const goals = await getGoals(req.uid) || {
      dailyCalorieTarget: 2000,
      proteinTarget: 100,
      carbsTarget: 250,
      fatTarget: 65,
    };

    const todayTotals = meals.reduce(
      (acc, m) => ({
        calories: acc.calories + (m.calories || 0),
        protein: acc.protein + (m.protein || 0),
        carbs: acc.carbs + (m.carbs || 0),
        fat: acc.fat + (m.fat || 0),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );

    const suggestion = await getMealSuggestion(todayTotals, goals);
    res.json({ suggestion });
  } catch (err) {
    console.error('Suggestion error:', err);
    res.status(502).json({
      error: { code: 'EXTERNAL_API_ERROR', message: 'AI suggestion service unavailable' },
    });
  }
});

module.exports = router;
