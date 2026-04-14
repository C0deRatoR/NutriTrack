/**
 * Vertex AI / Gemini Service — AI Meal Suggestions
 * Stubbed with mock responses until GCP credentials are provided.
 */

/**
 * Generate a meal suggestion based on current intake vs goals
 * @param {object} todayTotals - { calories, protein, carbs, fat }
 * @param {object} goals - { dailyCalorieTarget, proteinTarget, carbsTarget, fatTarget }
 * @returns {Promise<string>} Suggestion text
 */
async function getMealSuggestion(todayTotals, goals) {
  const projectId = process.env.VERTEX_AI_PROJECT_ID;
  const location = process.env.VERTEX_AI_LOCATION;

  // If Vertex AI is not configured, return a smart mock suggestion
  if (!projectId || !location) {
    return generateMockSuggestion(todayTotals, goals);
  }

  // When GCP is configured, this will use the Vertex AI Gemini API:
  // const { VertexAI } = require('@google-cloud/vertexai');
  // const vertex = new VertexAI({ project: projectId, location });
  // const model = vertex.getGenerativeModel({ model: 'gemini-1.5-flash' });
  // const prompt = buildPrompt(todayTotals, goals);
  // const result = await model.generateContent(prompt);
  // return result.response.text();

  return generateMockSuggestion(todayTotals, goals);
}

/**
 * Build the Gemini prompt from user data
 */
function buildPrompt(totals, goals) {
  return `The user has consumed ${totals.calories} calories today: ${totals.protein}g protein, ${totals.carbs}g carbs, ${totals.fat}g fat. Their daily goal is ${goals.dailyCalorieTarget} calories with ${goals.proteinTarget}g protein, ${goals.carbsTarget}g carbs, and ${goals.fatTarget}g fat. Suggest one healthy meal for their next eating occasion with approximate nutrition values. Keep it concise (3-4 sentences).`;
}

/**
 * Mock suggestion generator — contextually aware
 */
function generateMockSuggestion(totals, goals) {
  const remaining = {
    calories: goals.dailyCalorieTarget - totals.calories,
    protein: goals.proteinTarget - totals.protein,
  };

  const suggestions = [
    {
      condition: () => remaining.protein > 30,
      text: `Consider a grilled chicken breast salad with quinoa and roasted vegetables. This would provide approximately 450 calories, 35g protein, 40g carbs, and 12g fat — helping you hit your protein target for the day.`,
    },
    {
      condition: () => remaining.calories < 400,
      text: `You're close to your calorie goal! Try a light Greek yogurt parfait with berries and a drizzle of honey. This provides around 180 calories, 15g protein, 25g carbs, and 3g fat — a satisfying end to your day.`,
    },
    {
      condition: () => remaining.calories > 600,
      text: `You have room for a hearty meal. A salmon fillet with sweet potato mash and steamed broccoli would be excellent — approximately 520 calories, 32g protein, 45g carbs, and 16g fat. Rich in omega-3s for brain health.`,
    },
    {
      condition: () => true, // default
      text: `A Mediterranean-style lentil soup with a side of whole grain bread would complement your intake perfectly. This provides approximately 380 calories, 18g protein, 55g carbs, and 8g fat — packed with fiber and micronutrients.`,
    },
  ];

  const match = suggestions.find((s) => s.condition());
  return match.text;
}

module.exports = { getMealSuggestion, buildPrompt };
