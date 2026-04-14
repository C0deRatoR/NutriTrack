/**
 * Data Store — Bridge between routes and Firestore
 * Replaced simple in-memory store with real Firestore calls.
 */

const firestore = require('./firestoreService');

/**
 * Get user goals
 */
async function getGoals(uid) {
  const user = await firestore.getUser(uid);
  return user ? user.goals : {
    dailyCalorieTarget: 2000,
    proteinTarget: 150,
    carbsTarget: 250,
    fatTarget: 70,
  };
}

/**
 * Set user goals
 */
async function setGoals(uid, goals) {
  const updated = await firestore.setUserData(uid, { goals });
  return updated.goals;
}

/**
 * Get today's meals
 */
async function getTodayMeals(uid) {
  const today = new Date().toISOString().split('T')[0];
  return await firestore.getMealsByDate(uid, today);
}

/**
 * Log a meal
 */
async function logMeal(uid, mealData) {
  return await firestore.logMeal(uid, mealData);
}

/**
 * Delete a meal
 */
async function deleteMeal(uid, mealId) {
  return await firestore.deleteMeal(uid, mealId);
}

/**
 * Get progress (meals in range)
 */
async function getMealsInRange(uid, days) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const isoCutoff = cutoff.toISOString().split('T')[0];
  return await firestore.getMealsInRange(uid, isoCutoff);
}

module.exports = {
  getGoals,
  setGoals,
  getTodayMeals,
  logMeal,
  deleteMeal,
  getMealsInRange,
};
