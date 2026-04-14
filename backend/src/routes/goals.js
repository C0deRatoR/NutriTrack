const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getGoals, setGoals } = require('../services/dataStore');

/**
 * GET /api/v1/goals
 * Get current health goals
 */
router.get('/', auth, async (req, res) => {
  try {
    const goals = await getGoals(req.uid);
    if (!goals) {
      return res.json({
        dailyCalorieTarget: 2000,
        proteinTarget: 100,
        carbsTarget: 250,
        fatTarget: 65,
      });
    }
    res.json(goals);
  } catch (err) {
    console.error('Get goals error:', err);
    res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch goals' } });
  }
});

/**
 * PUT /api/v1/goals
 * Set/update health goals
 */
router.put('/', auth, async (req, res) => {
  try {
    const { dailyCalorieTarget, proteinTarget, carbsTarget, fatTarget } = req.body;

    if (dailyCalorieTarget !== undefined && (typeof dailyCalorieTarget !== 'number' || dailyCalorieTarget <= 0)) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'dailyCalorieTarget must be a positive number', field: 'dailyCalorieTarget' },
      });
    }

    const updated = await setGoals(req.uid, {
      ...(dailyCalorieTarget !== undefined && { dailyCalorieTarget }),
      ...(proteinTarget !== undefined && { proteinTarget }),
      ...(carbsTarget !== undefined && { carbsTarget }),
      ...(fatTarget !== undefined && { fatTarget }),
    });

    res.json({ success: true, ...updated });
  } catch (err) {
    console.error('Set goals error:', err);
    res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to update goals' } });
  }
});

module.exports = router;
