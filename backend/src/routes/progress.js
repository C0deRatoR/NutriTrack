const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getMealsInRange } = require('../services/dataStore');

/**
 * GET /api/v1/progress?range=7d|30d
 * Get progress summary for a date range
 */
router.get('/', auth, async (req, res) => {
  try {
    const range = req.query.range || '7d';
    const days = range === '30d' ? 30 : 7;

    const meals = await getMealsInRange(req.uid, days);

    // Group by date and aggregate
    const byDate = {};
    meals.forEach((m) => {
      if (!byDate[m.date]) {
        byDate[m.date] = { date: m.date, calories: 0, protein: 0, carbs: 0, fat: 0 };
      }
      byDate[m.date].calories += m.calories || 0;
      byDate[m.date].protein += m.protein || 0;
      byDate[m.date].carbs += m.carbs || 0;
      byDate[m.date].fat += m.fat || 0;
    });

    const daysData = Object.values(byDate).sort((a, b) => a.date.localeCompare(b.date));

    res.json({ days: daysData });
  } catch (err) {
    console.error('Progress error:', err);
    res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch progress' } });
  }
});

module.exports = router;
