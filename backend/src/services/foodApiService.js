/**
 * Food API Service — Open Food Facts
 * Free API, no key required.
 */

const BASE_URL = 'https://world.openfoodfacts.org';

/**
 * Search for food items by name
 * @param {string} query - Search term
 * @returns {Promise<Array>} Array of food items with nutrition data
 */
async function searchFood(query) {
  try {
    const url = `${BASE_URL}/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=10`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Open Food Facts API returned ${response.status}`);
    }

    const data = await response.json();
    const results = (data.products || []).map((p) => ({
      id: p._id || p.code,
      name: p.product_name || 'Unknown',
      brand: p.brands || '',
      calories: Math.round(p.nutriments?.['energy-kcal_100g'] || 0),
      protein: Math.round((p.nutriments?.proteins_100g || 0) * 10) / 10,
      carbs: Math.round((p.nutriments?.carbohydrates_100g || 0) * 10) / 10,
      fat: Math.round((p.nutriments?.fat_100g || 0) * 10) / 10,
      servingUnit: 'serving',
      servingSize: '100g',
      image: p.image_small_url || null,
    }));

    // Filter out items without names
    return results.filter((r) => r.name && r.name !== 'Unknown');
  } catch (error) {
    console.error('Food API search error:', error.message);
    // Return mock results as fallback
    return getFallbackResults(query);
  }
}

/**
 * Fallback mock results when API is unavailable
 */
function getFallbackResults(query) {
  const mockFoods = [
    { id: 'mock-1', name: 'Boiled Egg', brand: '', calories: 155, protein: 12.6, carbs: 1.1, fat: 10.6, servingUnit: 'serving', servingSize: '100g' },
    { id: 'mock-2', name: 'Banana', brand: '', calories: 89, protein: 1.1, carbs: 22.8, fat: 0.3, servingUnit: 'serving', servingSize: '100g' },
    { id: 'mock-3', name: 'Greek Yogurt', brand: '', calories: 59, protein: 10, carbs: 3.6, fat: 0.7, servingUnit: 'serving', servingSize: '100g' },
    { id: 'mock-4', name: 'Chicken Breast', brand: '', calories: 165, protein: 31, carbs: 0, fat: 3.6, servingUnit: 'serving', servingSize: '100g' },
    { id: 'mock-5', name: 'Brown Rice', brand: '', calories: 112, protein: 2.3, carbs: 23.5, fat: 0.8, servingUnit: 'serving', servingSize: '100g' },
    { id: 'mock-6', name: 'Avocado', brand: '', calories: 160, protein: 2, carbs: 8.5, fat: 14.7, servingUnit: 'serving', servingSize: '100g' },
    { id: 'mock-7', name: 'Salmon Fillet', brand: '', calories: 208, protein: 20, carbs: 0, fat: 13, servingUnit: 'serving', servingSize: '100g' },
    { id: 'mock-8', name: 'Oatmeal', brand: '', calories: 68, protein: 2.4, carbs: 12, fat: 1.4, servingUnit: 'serving', servingSize: '100g' },
  ];
  const q = query.toLowerCase();
  return mockFoods.filter((f) => f.name.toLowerCase().includes(q));
}

module.exports = { searchFood };
