const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getGoals, setGoals } = require('../services/dataStore');

/**
 * GET /api/v1/goals
 * Get current health goals
 */
router.get('/', auth, (req, res) => {
  const goals = getGoals(req.uid);
  if (!goals) {
    return res.json({
      dailyCalorieTarget: 2000,
      proteinTarget: 100,
      carbsTarget: 250,
      fatTarget: 65,
    });
  }
  res.json(goals);
});

/**
 * PUT /api/v1/goals
 * Set/update health goals
 */
router.put('/', auth, (req, res) => {
  const { dailyCalorieTarget, proteinTarget, carbsTarget, fatTarget } = req.body;

  if (dailyCalorieTarget !== undefined && (typeof dailyCalorieTarget !== 'number' || dailyCalorieTarget <= 0)) {
    return res.status(400).json({
      error: { code: 'VALIDATION_ERROR', message: 'dailyCalorieTarget must be a positive number', field: 'dailyCalorieTarget' },
    });
  }

  const updated = setGoals(req.uid, {
    ...(dailyCalorieTarget !== undefined && { dailyCalorieTarget }),
    ...(proteinTarget !== undefined && { proteinTarget }),
    ...(carbsTarget !== undefined && { carbsTarget }),
    ...(fatTarget !== undefined && { fatTarget }),
  });

  res.json({ success: true, ...updated });
});

module.exports = router;
