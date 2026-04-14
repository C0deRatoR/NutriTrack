/**
 * In-Memory Data Store — Mock Firestore
 * Replaced with Cloud Firestore when GCP is configured.
 */

const store = {
  users: {
    'mock-user-001': {
      displayName: 'Elena Richardson',
      email: 'elena@example.com',
      createdAt: '2025-01-01T00:00:00Z',
      goals: {
        dailyCalorieTarget: 1900,
        proteinTarget: 120,
        carbsTarget: 250,
        fatTarget: 70,
      },
    },
  },
  meals: {
    'mock-user-001': [
      {
        id: 'meal-001',
        date: new Date().toISOString().split('T')[0],
        mealType: 'breakfast',
        foodName: 'Oat Milk Latte',
        quantity: 1,
        servingUnit: 'cup',
        calories: 120,
        protein: 3,
        carbs: 16,
        fat: 5,
        loggedAt: new Date().toISOString(),
      },
      {
        id: 'meal-002',
        date: new Date().toISOString().split('T')[0],
        mealType: 'lunch',
        foodName: 'Quinoa Power Bowl',
        quantity: 1,
        servingUnit: 'bowl',
        calories: 540,
        protein: 22,
        carbs: 68,
        fat: 18,
        loggedAt: new Date().toISOString(),
      },
      {
        id: 'meal-003',
        date: new Date().toISOString().split('T')[0],
        mealType: 'snack',
        foodName: 'Greek Chickpea Salad',
        quantity: 1,
        servingUnit: 'serving',
        calories: 420,
        protein: 18,
        carbs: 45,
        fat: 14,
        loggedAt: new Date().toISOString(),
      },
    ],
  },
};

/**
 * Get user by ID
 */
function getUser(uid) {
  return store.users[uid] || null;
}

/**
 * Get today's meals for a user
 */
function getTodayMeals(uid) {
  const today = new Date().toISOString().split('T')[0];
  const userMeals = store.meals[uid] || [];
  return userMeals.filter((m) => m.date === today);
}

/**
 * Log a meal
 */
function logMeal(uid, meal) {
  if (!store.meals[uid]) store.meals[uid] = [];
  const newMeal = {
    id: `meal-${Date.now()}`,
    ...meal,
    date: meal.date || new Date().toISOString().split('T')[0],
    loggedAt: new Date().toISOString(),
  };
  store.meals[uid].push(newMeal);
  return newMeal;
}

/**
 * Delete a meal
 */
function deleteMeal(uid, mealId) {
  if (!store.meals[uid]) return false;
  const idx = store.meals[uid].findIndex((m) => m.id === mealId);
  if (idx === -1) return false;
  store.meals[uid].splice(idx, 1);
  return true;
}

/**
 * Get meals for a date range (progress)
 */
function getMealsInRange(uid, days) {
  const userMeals = store.meals[uid] || [];
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  return userMeals.filter((m) => new Date(m.date) >= cutoff);
}

/**
 * Get/set goals
 */
function getGoals(uid) {
  const user = store.users[uid];
  return user ? user.goals : null;
}

function setGoals(uid, goals) {
  if (!store.users[uid]) {
    store.users[uid] = { displayName: 'User', email: '', createdAt: new Date().toISOString(), goals: {} };
  }
  store.users[uid].goals = { ...store.users[uid].goals, ...goals };
  return store.users[uid].goals;
}

module.exports = {
  getUser,
  getTodayMeals,
  logMeal,
  deleteMeal,
  getMealsInRange,
  getGoals,
  setGoals,
};
