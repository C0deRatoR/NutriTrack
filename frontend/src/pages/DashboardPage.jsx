import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { getTodayMeals, getGoals, getSuggestion } from '../services/api'
import { useToast } from '../context/ToastContext'

const MEAL_TYPE_ICONS = {
  breakfast: 'coffee',
  lunch: 'restaurant',
  dinner: 'dinner_dining',
  snack: 'local_cafe',
}

export default function DashboardPage() {
  const { addToast } = useToast()
  const [meals, setMeals] = useState([])
  const [totals, setTotals] = useState({ calories: 0, protein: 0, carbs: 0, fat: 0 })
  const [goals, setGoals] = useState({ dailyCalorieTarget: 1900, proteinTarget: 120, carbsTarget: 250, fatTarget: 70 })
  const [suggestion, setSuggestion] = useState(null)
  const [loadingData, setLoadingData] = useState(true)
  const [loadingSuggestion, setLoadingSuggestion] = useState(false)

  const fetchDashboard = useCallback(async () => {
    try {
      const [mealsData, goalsData] = await Promise.all([getTodayMeals(), getGoals()])
      setMeals(mealsData.meals || [])
      setTotals(mealsData.totals || { calories: 0, protein: 0, carbs: 0, fat: 0 })
      setGoals(goalsData || goals)
    } catch (err) {
      addToast({ message: 'Could not load dashboard data.', type: 'error' })
    } finally {
      setLoadingData(false)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { fetchDashboard() }, [fetchDashboard])

  const fetchSuggestion = async () => {
    setLoadingSuggestion(true)
    try {
      const data = await getSuggestion()
      setSuggestion(data.suggestion)
    } catch {
      addToast({ message: 'AI suggestion unavailable right now.', type: 'error' })
    } finally {
      setLoadingSuggestion(false)
    }
  }

  const caloriesConsumed = totals.calories
  const calorieGoal = goals.dailyCalorieTarget
  const pctGoal = calorieGoal > 0 ? Math.min(Math.round((caloriesConsumed / calorieGoal) * 100), 100) : 0
  const remaining = Math.max(calorieGoal - caloriesConsumed, 0)

  const macros = [
    { label: 'PROTEIN', current: totals.protein, goal: goals.proteinTarget, pct: goals.proteinTarget > 0 ? Math.min(Math.round((totals.protein / goals.proteinTarget) * 100), 100) : 0, color: 'primary' },
    { label: 'CARBS', current: totals.carbs, goal: goals.carbsTarget, pct: goals.carbsTarget > 0 ? Math.min(Math.round((totals.carbs / goals.carbsTarget) * 100), 100) : 0, color: 'secondary' },
    { label: 'FATS', current: totals.fat, goal: goals.fatTarget, pct: goals.fatTarget > 0 ? Math.min(Math.round((totals.fat / goals.fatTarget) * 100), 100) : 0, color: 'tertiary' },
  ]

  // SVG ring
  const radius = 40
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (pctGoal / 100) * circumference

  if (loadingData) {
    return (
      <div className="max-w-7xl mx-auto flex items-center justify-center h-64">
        <span className="material-symbols-outlined animate-spin text-primary text-4xl">progress_activity</span>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-12">
      {/* ── Sidebar / Quick Stats ── */}
      <aside className="hidden lg:flex flex-col py-8 px-4 gap-8 bg-surface-container-low h-fit w-72 rounded-[2rem] sticky top-28">
        <div className="px-2">
          <h2 className="text-lg font-bold text-on-surface font-headline">Quick Stats</h2>
          <p className="text-xs text-on-surface/70 uppercase tracking-widest mt-1">Your daily glance</p>
        </div>
        <div className="flex flex-col gap-2">
          {[
            { icon: 'show_chart', label: 'Daily Summary', active: true },
            { icon: 'water_drop', label: 'Water Intake' },
            { icon: 'pie_chart', label: 'Macro Split' },
            { icon: 'history', label: 'Recent Activity' },
          ].map((item) => (
            <div
              key={item.label}
              className={`flex items-center gap-4 py-3 px-4 rounded-xl transition-all duration-200 ease-in-out ${
                item.active
                  ? 'bg-surface-container-lowest text-primary font-semibold shadow-sm'
                  : 'text-on-surface/70 hover:bg-surface-container-lowest/50'
              }`}
            >
              <span className="material-symbols-outlined">{item.icon}</span>
              <span className="text-sm font-label">{item.label}</span>
            </div>
          ))}
        </div>
        <Link
          to="/logger"
          className="mt-4 py-4 px-6 bg-gradient-to-r from-primary to-primary-dim text-on-primary rounded-xl font-bold text-sm shadow-sm active:scale-95 transition-all text-center"
        >
          Log Quick Meal
        </Link>
      </aside>

      {/* ── Main Content Area ── */}
      <div className="flex-1 space-y-12">
        {/* Hero / Daily Progress Bento */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Large Calorie Progress Card */}
          <div className="md:col-span-7 bg-surface-container-low rounded-[2.5rem] p-10 flex flex-col items-center justify-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl" />
            <div className="relative w-64 h-64 mb-6">
              <svg className="w-full h-full nutri-progress-ring" viewBox="0 0 100 100">
                <circle
                  className="text-primary-fixed-dim stroke-current"
                  cx="50" cy="50" r={radius}
                  fill="transparent" strokeWidth="8"
                />
                <circle
                  className="text-primary stroke-current transition-all duration-1000"
                  cx="50" cy="50" r={radius}
                  fill="transparent" strokeWidth="8"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-5xl font-extrabold font-headline tracking-tighter text-on-surface">
                  {remaining.toLocaleString()}
                </span>
                <span className="text-xs uppercase tracking-[0.2em] font-label text-on-surface-variant font-medium">
                  kcal left
                </span>
              </div>
            </div>
            <div className="text-center">
              <h1 className="text-3xl font-bold font-headline text-primary mb-2">
                {pctGoal}% of your goal
              </h1>
              <p className="text-on-surface-variant text-sm max-w-xs leading-relaxed">
                {pctGoal < 50 ? "Keep going — you're building momentum!" : pctGoal < 85 ? "Great progress! You've hit your afternoon milestone." : "Amazing! Nearly at your daily goal. Stay mindful."}
              </p>
            </div>
          </div>

          {/* Right column */}
          <div className="md:col-span-5 flex flex-col gap-8">
            {/* AI Suggestion Card */}
            <div className="bg-surface-container-lowest rounded-[2rem] p-8 shadow-sm ghost-border flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className="text-[10px] uppercase tracking-widest font-bold text-primary mb-1 block">AI Suggestion</span>
                  <h3 className="text-xl font-bold font-headline">Today's Recommendation</h3>
                </div>
                <span className="material-symbols-outlined text-primary text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
              </div>
              {suggestion ? (
                <p className="text-sm text-on-surface-variant leading-relaxed flex-1">{suggestion}</p>
              ) : (
                <p className="text-sm text-on-surface/40 leading-relaxed mb-4 flex-1">
                  Get a personalised meal suggestion based on your intake today.
                </p>
              )}
              <button
                id="btn-get-suggestion"
                onClick={fetchSuggestion}
                disabled={loadingSuggestion}
                className="mt-4 flex items-center gap-2 text-primary font-semibold text-sm hover:underline disabled:opacity-50"
              >
                {loadingSuggestion ? (
                  <><span className="material-symbols-outlined text-base animate-spin">progress_activity</span>Generating...</>
                ) : (
                  <><span className="material-symbols-outlined text-base">refresh</span>{suggestion ? 'Refresh suggestion' : 'Get suggestion'}</>
                )}
              </button>
            </div>

            {/* Mindful Tip */}
            <div className="bg-primary text-on-primary rounded-[2rem] p-8 shadow-sm overflow-hidden relative group">
              <div className="relative z-10">
                <span className="text-[10px] uppercase tracking-[0.25em] font-bold opacity-80 mb-2 block">Mindful Tip</span>
                <h4 className="text-lg font-semibold leading-snug">
                  "Eating slowly allows your brain to recognize satiety signals."
                </h4>
              </div>
              <span className="material-symbols-outlined absolute -bottom-4 -right-4 text-8xl opacity-10 rotate-12 group-hover:rotate-0 transition-transform duration-500">
                lightbulb
              </span>
            </div>
          </div>
        </section>

        {/* Macronutrients Section */}
        <section className="space-y-6">
          <div className="flex justify-between items-end">
            <h2 className="text-2xl font-bold font-headline tracking-tight">Macronutrients</h2>
            <span className="text-xs font-label uppercase tracking-widest text-on-surface-variant font-bold">Daily Split</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {macros.map((m) => (
              <div key={m.label} className="bg-surface-container-low rounded-[1.5rem] p-6 hover:bg-surface-container-lowest transition-colors group cursor-default">
                <div className="flex justify-between items-center mb-4">
                  <span className={`text-xs font-bold text-${m.color} font-label`}>{m.label}</span>
                  <span className="text-sm font-bold text-on-surface">{m.current}g / {m.goal}g</span>
                </div>
                <div className="h-2 w-full bg-surface-container-high rounded-full overflow-hidden">
                  <div
                    className={`h-full bg-${m.color} rounded-full transition-all duration-700`}
                    style={{ width: `${m.pct}%` }}
                  />
                </div>
                <p className="text-xs mt-4 text-on-surface-variant opacity-70 group-hover:opacity-100 transition-opacity">
                  {m.pct}% of your daily {m.label.toLowerCase()} goal achieved.
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Activity */}
        <section className="space-y-8 pb-12">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-bold font-headline tracking-tight">Today's Meals</h2>
            <div className="h-[1px] flex-1 bg-outline-variant/20" />
          </div>
          {meals.length === 0 ? (
            <div className="text-center py-16 text-on-surface/40">
              <span className="material-symbols-outlined text-5xl mb-4 block">restaurant_menu</span>
              <p>No meals logged today. <Link to="/logger" className="text-primary font-semibold underline">Log your first one!</Link></p>
            </div>
          ) : (
            <div className="space-y-4">
              {meals.map((meal) => (
                <div key={meal.id} className="flex items-center justify-between p-6 bg-surface-container-low rounded-2xl hover:translate-x-2 transition-transform duration-300">
                  <div className="flex items-center gap-6">
                    <div className="w-14 h-14 bg-surface-container-lowest rounded-2xl flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined text-2xl">{MEAL_TYPE_ICONS[meal.mealType] || 'restaurant'}</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-on-surface">{meal.foodName}</h4>
                      <p className="text-sm text-on-surface-variant font-label capitalize">
                        {meal.mealType} • {meal.quantity} {meal.servingUnit}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold font-headline text-primary">{meal.calories}</span>
                    <span className="text-xs uppercase text-on-surface-variant block font-bold tracking-widest">kcal</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
