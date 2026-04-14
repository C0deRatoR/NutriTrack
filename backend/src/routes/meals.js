const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { searchFood } = require('../services/foodApiService');
const { getTodayMeals, logMeal, deleteMeal } = require('../services/dataStore');

/**
 * GET /api/v1/meals/search?q={query}
 * Search food items via Open Food Facts
 */
router.get('/search', auth, async (req, res) => {
  try {
    const query = req.query.q;
    if (!query || query.trim().length === 0) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Search query is required', field: 'q' },
      });
    }
    const results = await searchFood(query);
    res.json({ results });
  } catch (err) {
    console.error('Meal search error:', err);
    res.status(502).json({
      error: { code: 'EXTERNAL_API_ERROR', message: 'Food search service unavailable' },
    });
  }
});

/**
 * GET /api/v1/meals/today
 * Get today's logged meals and totals
 */
router.get('/today', auth, async (req, res) => {
  try {
    const meals = await getTodayMeals(req.uid);
    const totals = meals.reduce(
      (acc, m) => ({
        calories: acc.calories + (m.calories || 0),
        protein: acc.protein + (m.protein || 0),
        carbs: acc.carbs + (m.carbs || 0),
        fat: acc.fat + (m.fat || 0),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
    res.json({ meals, totals });
  } catch (err) {
    console.error('Fetch today meals error:', err);
    res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch today\'s meals' } });
  }
});

/**
 * POST /api/v1/meals/log
 * Log a new meal entry
 */
router.post('/log', auth, async (req, res) => {
  try {
    const { foodName, quantity, servingUnit, mealType, date, calories, protein, carbs, fat } = req.body;

    if (!foodName) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'foodName is required', field: 'foodName' },
      });
    }
    if (!quantity || quantity <= 0) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'quantity must be a positive number', field: 'quantity' },
      });
    }

    const meal = await logMeal(req.uid, {
      foodName,
      quantity: Number(quantity),
      servingUnit: servingUnit || 'serving',
      mealType: mealType || 'snack',
      date: date || new Date().toISOString().split('T')[0],
      calories: Number(calories) || 0,
      protein: Number(protein) || 0,
      carbs: Number(carbs) || 0,
      fat: Number(fat) || 0,
    });

    res.json({ success: true, mealLogId: meal.id });
  } catch (err) {
    console.error('Log meal error:', err);
    res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to log meal' } });
  }
});

/**
 * DELETE /api/v1/meals/:mealLogId
 * Delete a meal entry
 */
router.delete('/:mealLogId', auth, async (req, res) => {
  try {
    await deleteMeal(req.uid, req.params.mealLogId);
    res.json({ success: true });
  } catch (err) {
    console.error('Delete meal error:', err);
    res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to delete meal' } });
  }
});

module.exports = router;
