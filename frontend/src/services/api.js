/**
 * NutriTrack API Service Layer
 * Centralises all fetch() calls to the backend.
 * The base URL is read from the VITE_API_BASE_URL env var,
 * falling back to the local dev server.
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1';

/**
 * Core request helper — throws on non-2xx responses.
 */
async function request(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const headers = { 'Content-Type': 'application/json', ...options.headers };

  const res = await fetch(url, { ...options, headers });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const message = body?.error?.message || `HTTP ${res.status}`;
    throw new Error(message);
  }

  return res.json();
}

// ──────────────────────────────────────────────
//  Meals
// ──────────────────────────────────────────────

/** Search food items from Open Food Facts via backend proxy */
export function searchFood(query) {
  return request(`/meals/search?q=${encodeURIComponent(query)}`);
}

/** Get today's logged meals + macro totals */
export function getTodayMeals() {
  return request('/meals/today');
}

/** Log a new meal entry */
export function logMeal(meal) {
  return request('/meals/log', { method: 'POST', body: JSON.stringify(meal) });
}

/** Delete a meal log entry */
export function deleteMeal(mealLogId) {
  return request(`/meals/${mealLogId}`, { method: 'DELETE' });
}

// ──────────────────────────────────────────────
//  Progress
// ──────────────────────────────────────────────

/** Get weekly (7d) or monthly (30d) progress data */
export function getProgress(range = '7d') {
  return request(`/progress?range=${range}`);
}

// ──────────────────────────────────────────────
//  Goals
// ──────────────────────────────────────────────

/** Get the current health goals */
export function getGoals() {
  return request('/goals');
}

/** Update health goals */
export function updateGoals(goals) {
  return request('/goals', { method: 'PUT', body: JSON.stringify(goals) });
}

// ──────────────────────────────────────────────
//  AI Suggestions
// ──────────────────────────────────────────────

/** Get an AI meal suggestion for the current day */
export function getSuggestion() {
  return request('/suggestions');
}

// ──────────────────────────────────────────────
//  Health check
// ──────────────────────────────────────────────
export function healthCheck() {
  return request('/health');
}
