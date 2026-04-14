import { useState, useEffect, useCallback } from 'react'
import { searchFood, logMeal, getTodayMeals, deleteMeal } from '../services/api'
import { useToast } from '../context/ToastContext'

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack']

export default function MealLoggerPage() {
  const { addToast } = useToast()

  // Search
  const [query, setQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searching, setSearching] = useState(false)

  // Manual log form
  const [selected, setSelected] = useState(null)
  const [mealType, setMealType] = useState('snack')
  const [quantity, setQuantity] = useState(1)
  const [logging, setLogging] = useState(false)

  // Today's logs
  const [todayMeals, setTodayMeals] = useState([])
  const [loadingMeals, setLoadingMeals] = useState(true)

  const fetchTodayMeals = useCallback(async () => {
    try {
      const data = await getTodayMeals()
      setTodayMeals(data.meals || [])
    } catch {
      // silent refresh failure
    } finally {
      setLoadingMeals(false)
    }
  }, [])

  useEffect(() => { fetchTodayMeals() }, [fetchTodayMeals])

  // Debounced search
  useEffect(() => {
    if (!query.trim()) { setSearchResults([]); return }
    const timer = setTimeout(async () => {
      setSearching(true)
      try {
        const data = await searchFood(query)
        setSearchResults(data.results || [])
      } catch {
        addToast({ message: 'Food search failed. Try again.', type: 'error' })
        setSearchResults([])
      } finally {
        setSearching(false)
      }
    }, 500)
    return () => clearTimeout(timer)
  }, [query]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleSelectFood = (food) => {
    setSelected(food)
    setQuery('')
    setSearchResults([])
  }

  const handleLog = async () => {
    if (!selected) return
    setLogging(true)
    try {
      await logMeal({
        foodName: selected.name,
        quantity,
        servingUnit: selected.servingUnit || 'serving',
        mealType,
        calories: Math.round((selected.calories || 0) * quantity),
        protein: Math.round((selected.protein || 0) * quantity),
        carbs: Math.round((selected.carbs || 0) * quantity),
        fat: Math.round((selected.fat || 0) * quantity),
      })
      addToast({ message: `${selected.name} logged successfully! 🥗`, type: 'success' })
      setSelected(null)
      setQuantity(1)
      setMealType('snack')
      await fetchTodayMeals()
    } catch (err) {
      addToast({ message: err.message || 'Failed to log meal.', type: 'error' })
    } finally {
      setLogging(false)
    }
  }

  const handleDelete = async (mealLogId, name) => {
    try {
      await deleteMeal(mealLogId)
      addToast({ message: `${name} removed.`, type: 'info' })
      setTodayMeals((prev) => prev.filter((m) => m.id !== mealLogId))
    } catch {
      addToast({ message: 'Could not remove meal.', type: 'error' })
    }
  }

  return (
    <div className="max-w-5xl mx-auto w-full">
      {/* Page Title */}
      <div className="mb-12">
        <h1 className="text-5xl font-extrabold tracking-tighter text-on-surface mb-2 font-headline">
          Log your meal
        </h1>
        <p className="text-on-surface-variant text-lg font-light">
          Search any food and log it to your daily tracker.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Logger Section */}
        <section className="lg:col-span-7 space-y-8">
          {/* Food Search */}
          <div className="space-y-3">
            <label className="block font-label text-xs font-semibold uppercase tracking-widest text-on-surface-variant ml-2">
              Search food
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-5 top-1/2 -translate-y-1/2 text-outline">search</span>
              <input
                id="food-search-input"
                type="text"
                className="w-full pl-14 pr-5 py-5 bg-surface-container-low border-none rounded-[1.5rem] text-base placeholder:text-outline focus:ring-2 focus:ring-primary/20 transition-all font-body"
                placeholder="e.g. Avocado toast, Greek yogurt..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {searching && (
                <span className="material-symbols-outlined animate-spin absolute right-5 top-1/2 -translate-y-1/2 text-primary">progress_activity</span>
              )}
            </div>

            {/* Search results dropdown */}
            {searchResults.length > 0 && (
              <div className="bg-surface-container-lowest rounded-[1.5rem] shadow-xl border border-outline-variant/20 overflow-hidden">
                {searchResults.slice(0, 6).map((food, i) => (
                  <button
                    key={i}
                    id={`search-result-${i}`}
                    onClick={() => handleSelectFood(food)}
                    className="w-full flex items-center justify-between px-6 py-4 hover:bg-surface-container transition-colors text-left"
                  >
                    <div>
                      <p className="font-semibold text-on-surface">{food.name}</p>
                      <p className="text-xs text-on-surface-variant">{food.brand || 'Generic'} · {food.servingSize}</p>
                    </div>
                    <span className="text-sm font-bold text-primary">{food.calories} kcal</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Selected food + log form */}
          {selected && (
            <div className="bg-surface-container-low rounded-[1.5rem] p-8 space-y-6 border border-primary/10">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-bold text-primary uppercase tracking-widest mb-1">Selected</p>
                  <h3 className="text-xl font-bold font-headline">{selected.name}</h3>
                  <p className="text-sm text-on-surface-variant">{selected.brand || 'Generic'} · per {selected.servingSize}</p>
                </div>
                <button onClick={() => setSelected(null)} className="text-outline hover:text-error transition-colors" aria-label="Clear">
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              {/* Nutrition preview */}
              <div className="grid grid-cols-4 gap-3">
                {[
                  { label: 'Calories', val: Math.round((selected.calories || 0) * quantity) },
                  { label: 'Protein', val: `${Math.round((selected.protein || 0) * quantity)}g` },
                  { label: 'Carbs', val: `${Math.round((selected.carbs || 0) * quantity)}g` },
                  { label: 'Fat', val: `${Math.round((selected.fat || 0) * quantity)}g` },
                ].map((n) => (
                  <div key={n.label} className="bg-surface-container rounded-2xl p-4 text-center">
                    <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider mb-1">{n.label}</p>
                    <p className="text-lg font-extrabold font-headline text-on-surface">{n.val}</p>
                  </div>
                ))}
              </div>

              {/* Quantity + meal type */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2">Quantity (servings)</label>
                  <input
                    id="quantity-input"
                    type="number" min="0.25" step="0.25"
                    value={quantity}
                    onChange={(e) => setQuantity(parseFloat(e.target.value) || 1)}
                    className="w-full px-5 py-3 bg-surface-container border-none rounded-xl text-base font-body focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2">Meal Type</label>
                  <select
                    id="meal-type-select"
                    value={mealType}
                    onChange={(e) => setMealType(e.target.value)}
                    className="w-full px-5 py-3 bg-surface-container border-none rounded-xl text-base font-body focus:ring-2 focus:ring-primary/20 capitalize"
                  >
                    {MEAL_TYPES.map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                  </select>
                </div>
              </div>

              <button
                id="btn-log-meal"
                onClick={handleLog}
                disabled={logging}
                className="w-full py-5 rounded-[1.5rem] organic-gradient text-on-primary font-bold text-xl flex items-center justify-center gap-3 active:scale-95 duration-200 shadow-xl shadow-primary/10 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {logging ? (
                  <><span className="material-symbols-outlined animate-spin">progress_activity</span>Logging...</>
                ) : (
                  <>Log Meal<span className="material-symbols-outlined">arrow_forward</span></>
                )}
              </button>
            </div>
          )}

          {/* Empty state when nothing selected */}
          {!selected && (
            <div className="flex flex-col items-center justify-center py-16 text-on-surface/30 border-2 border-dashed border-outline-variant/20 rounded-[1.5rem]">
              <span className="material-symbols-outlined text-5xl mb-3">search</span>
              <p className="text-sm">Search for a food item above to log it</p>
            </div>
          )}
        </section>

        {/* Sidebar — Today's Logs */}
        <aside className="lg:col-span-5 space-y-8">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold font-headline">Today's Logs</h2>
              <span className="text-xs font-label font-bold text-on-surface-variant uppercase tracking-widest">
                {todayMeals.length} {todayMeals.length === 1 ? 'meal' : 'meals'}
              </span>
            </div>

            {loadingMeals ? (
              <div className="flex justify-center py-8">
                <span className="material-symbols-outlined animate-spin text-primary text-3xl">progress_activity</span>
              </div>
            ) : todayMeals.length === 0 ? (
              <div className="text-center py-12 text-on-surface/30">
                <span className="material-symbols-outlined text-4xl mb-3 block">restaurant_menu</span>
                <p className="text-sm">Nothing logged yet today</p>
              </div>
            ) : (
              <div className="space-y-4">
                {todayMeals.map((meal) => (
                  <div key={meal.id} className="flex gap-4 items-center group bg-surface-container-low rounded-2xl p-5">
                    <div className="w-12 h-12 rounded-xl bg-surface-container-high flex items-center justify-center flex-shrink-0">
                      <span className="material-symbols-outlined text-primary text-xl">restaurant</span>
                    </div>
                    <div className="flex-grow min-w-0">
                      <h4 className="font-bold text-on-surface truncate">{meal.foodName}</h4>
                      <p className="text-xs text-on-surface-variant capitalize">
                        {meal.mealType} · {meal.quantity} {meal.servingUnit}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-bold text-primary">{meal.calories}</p>
                      <p className="text-[10px] text-on-surface-variant uppercase font-bold tracking-widest">kcal</p>
                    </div>
                    <button
                      onClick={() => handleDelete(meal.id, meal.foodName)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-outline hover:text-error ml-1"
                      aria-label={`Remove ${meal.foodName}`}
                    >
                      <span className="material-symbols-outlined text-lg">delete_outline</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
