/**
 * Firestore Service — NutriTrack Production DB
 * Handles all reads/writes to Google Cloud Firestore.
 */

const admin = require('firebase-admin');

// Initialize Firebase Admin
// In Cloud Run, it automatically uses the service's service account.
// Locally, it uses FIREBASE_SERVICE_ACCOUNT_PATH from .env.
if (!admin.apps.length) {
  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
  if (serviceAccountPath) {
    const serviceAccount = require(serviceAccountPath);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
  } else {
    // Default initialization (works on Cloud Run/GCP automatically)
    admin.initializeApp();
  }
}

const db = admin.firestore();

/**
 * Get user document
 */
async function getUser(uid) {
  const doc = await db.collection('users').doc(uid).get();
  return doc.exists ? doc.data() : null;
}

/**
 * Update user profile/goals
 */
async function setUserData(uid, data) {
  await db.collection('users').doc(uid).set(data, { merge: true });
  return data;
}

/**
 * Log a meal to Firestore
 */
async function logMeal(uid, mealData) {
  const mealRef = db.collection('users').doc(uid).collection('meals').doc();
  const meal = {
    id: mealRef.id,
    uid,
    ...mealData,
    loggedAt: admin.firestore.FieldValue.serverTimestamp(),
  };
  await mealRef.set(meal);
  return meal;
}

/**
 * Get meals for a specific date
 */
async function getMealsByDate(uid, date) {
  const snapshot = await db.collection('users')
    .doc(uid)
    .collection('meals')
    .where('date', '==', date)
    .orderBy('loggedAt', 'desc')
    .get();

  return snapshot.docs.map(doc => ({
    ...doc.data(),
    // Convert Firestore timestamp to ISO string for frontend
    loggedAt: doc.data().loggedAt?.toDate().toISOString(),
  }));
}

/**
 * Get meals in date range (for progress)
 */
async function getMealsInRange(uid, cutoffDate) {
  const snapshot = await db.collection('users')
    .doc(uid)
    .collection('meals')
    .where('date', '>=', cutoffDate)
    .orderBy('date', 'desc')
    .get();

  return snapshot.docs.map(doc => ({
    ...doc.data(),
    loggedAt: doc.data().loggedAt?.toDate().toISOString(),
  }));
}

/**
 * Delete a meal
 */
async function deleteMeal(uid, mealId) {
  await db.collection('users').doc(uid).collection('meals').doc(mealId).delete();
  return true;
}

module.exports = {
  db,
  getUser,
  setUserData,
  logMeal,
  getMealsByDate,
  getMealsInRange,
  deleteMeal,
};
