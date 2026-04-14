/**
 * Vertex AI / Gemini Service — AI Meal Suggestions
 * Now uses the real @google-cloud/vertexai SDK.
 */

const { VertexAI } = require('@google-cloud/vertexai');

/**
 * Generate a meal suggestion based on current intake vs goals
 */
async function getMealSuggestion(todayTotals, goals) {
  const projectId = process.env.VERTEX_AI_PROJECT_ID;
  const location = process.env.VERTEX_AI_LOCATION || 'us-central1';

  // Fallback to mock if not configured
  if (!projectId) {
    console.warn('VERTEX_AI_PROJECT_ID not set, using mock suggestions.');
    return generateMockSuggestion(todayTotals, goals);
  }

  try {
    const vertex = new VertexAI({ project: projectId, location });
    const model = vertex.getGenerativeModel({ 
      model: 'gemini-1.5-flash',
      generationConfig: { maxOutputTokens: 256, temperature: 0.7 }
    });

    const prompt = buildPrompt(todayTotals, goals);
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.candidates[0].content.parts[0].text.trim();
  } catch (error) {
    console.error('Vertex AI Error:', error);
    return generateMockSuggestion(todayTotals, goals);
  }
}

function buildPrompt(totals, goals) {
  return `Act as a nutrition assistant. The user has consumed ${totals.calories} calories today: ${totals.protein}g protein, ${totals.carbs}g carbs, ${totals.fat}g fat. 
Their daily goal is ${goals.dailyCalorieTarget} calories (${goals.proteinTarget}g protein, ${goals.carbsTarget}g carbs, ${goals.fatTarget}g fat). 
Suggest one healthy meal for their next eating occasion that would help balance these macros. 
Keep it concise (maximum 3 sentences). Include approximate nutrition values.`;
}

/**
 * Fallback Mock Generator (stays for robustness)
 */
function generateMockSuggestion(totals, goals) {
  const remaining = {
    calories: goals.dailyCalorieTarget - totals.calories,
    protein: goals.proteinTarget - totals.protein,
  };

  if (remaining.protein > 30) {
    return "Consider a grilled salmon fillet with steamed broccoli and brown rice. It's high in protein and healthy fats to help you reach your daily target.";
  }
  
  if (remaining.calories < 300) {
    return "You're nearly at your calorie goal. A light snack like small handful of almonds or a fresh apple would be perfect.";
  }

  return "A Mediterranean quinoa bowl with chickpeas, spinach, and feta would be a balanced choice for your next meal.";
}

module.exports = { getMealSuggestion, buildPrompt };
