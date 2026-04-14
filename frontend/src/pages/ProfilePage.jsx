import { useState, useEffect, useCallback } from 'react'
import { getGoals, updateGoals } from '../services/api'
import { useToast } from '../context/ToastContext'

const DIETARY_OPTIONS = ['Balanced', 'Vegan', 'Keto', 'Paleo', 'Gluten-Free', 'Vegetarian']

export default function ProfilePage() {
  const { addToast } = useToast()

  const [profile] = useState({
    name: 'Elena Richardson',
    age: 28,
    weight: 64,
    activityLevel: 'Moderately Active',
  })
  const [selectedDiet, setSelectedDiet] = useState('Balanced')

  const [goals, setGoals] = useState({
    dailyCalorieTarget: 1900,
    proteinTarget: 120,
    carbsTarget: 250,
    fatTarget: 70,
  })
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  const fetchGoals = useCallback(async () => {
    try {
      const data = await getGoals()
      setGoals(data)
    } catch {
      addToast({ message: 'Could not load goals.', type: 'error' })
    } finally {
      setLoading(false)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { fetchGoals() }, [fetchGoals])

  const handleSave = async () => {
    setSaving(true)
    try {
      const updated = await updateGoals({
        dailyCalorieTarget: Number(goals.dailyCalorieTarget),
        proteinTarget: Number(goals.proteinTarget),
        carbsTarget: Number(goals.carbsTarget),
        fatTarget: Number(goals.fatTarget),
      })
      setGoals(updated)
      addToast({ message: 'Goals updated successfully! 🎯', type: 'success' })
    } catch (err) {
      addToast({ message: err.message || 'Failed to update goals.', type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const proteinPct = Math.round((goals.proteinTarget / (goals.dailyCalorieTarget / 4)) * 100) || 0
  const carbsPct = Math.round((goals.carbsTarget / (goals.dailyCalorieTarget / 4)) * 100) || 0
  const fatsPct = Math.round((goals.fatTarget / (goals.dailyCalorieTarget / 9)) * 100) || 0

  return (
    <div className="max-w-5xl mx-auto">
      <header className="mb-16">
        <h1 className="text-5xl font-extrabold font-headline text-on-surface tracking-tight mb-4">
          Your Identity
        </h1>
        <p className="text-on-surface-variant font-medium max-w-xl">
          Fine-tune your personal biology and nutritional targets to receive the most accurate health insights.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Profile Section */}
        <section className="lg:col-span-7 space-y-12">
          {/* Personal Info */}
          <div className="bg-surface-container-low rounded-[1.5rem] p-8 space-y-8">
            <div className="flex items-center gap-4 border-b border-outline-variant/10 pb-6">
              <span className="material-symbols-outlined text-primary">person</span>
              <h2 className="font-headline font-bold text-xl tracking-tight">Personal Metrics</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[
                { label: 'Full Name', value: profile.name, type: 'text' },
                { label: 'Current Age', value: profile.age, type: 'number' },
                { label: 'Weight (kg)', value: profile.weight, type: 'number' },
              ].map((f) => (
                <div key={f.label} className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant px-1">{f.label}</label>
                  <input
                    type={f.type}
                    defaultValue={f.value}
                    readOnly
                    className="w-full bg-surface-container-lowest border-none rounded-[1rem] px-4 py-3 focus:ring-2 focus:ring-primary/20 text-on-surface font-medium opacity-70 cursor-not-allowed"
                  />
                </div>
              ))}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant px-1">Activity Level</label>
                <select
                  defaultValue={profile.activityLevel}
                  className="w-full bg-surface-container-lowest border-none rounded-[1rem] px-4 py-3 focus:ring-2 focus:ring-primary/20 text-on-surface font-medium appearance-none opacity-70 cursor-not-allowed"
                  disabled
                >
                  <option>Sedentary</option>
                  <option>Lightly Active</option>
                  <option>Moderately Active</option>
                  <option>Very Active</option>
                </select>
              </div>
            </div>
          </div>

          {/* Dietary Preferences */}
          <div className="bg-surface-container-low rounded-[1.5rem] p-8 space-y-8">
            <div className="flex items-center gap-4 border-b border-outline-variant/10 pb-6">
              <span className="material-symbols-outlined text-primary">restaurant</span>
              <h2 className="font-headline font-bold text-xl tracking-tight">Dietary Philosophy</h2>
            </div>
            <div className="flex flex-wrap gap-3">
              {DIETARY_OPTIONS.map((diet) => (
                <button
                  key={diet}
                  id={`diet-${diet.toLowerCase()}`}
                  onClick={() => setSelectedDiet(diet)}
                  className={`px-6 py-2 rounded-full font-semibold text-sm transition-all duration-200 ${
                    selectedDiet === diet
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest'
                  }`}
                >
                  {diet}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Goals Section */}
        <section className="lg:col-span-5 sticky top-32 space-y-8">
          <div className="bg-white rounded-[1.5rem] p-8 shadow-sm ghost-border space-y-8">
            <div className="flex items-center gap-4 border-b border-outline-variant/10 pb-6">
              <span className="material-symbols-outlined text-primary">ads_click</span>
              <h2 className="font-headline font-bold text-xl tracking-tight">Daily Intentions</h2>
            </div>

            {loading ? (
              <div className="flex justify-center py-8">
                <span className="material-symbols-outlined animate-spin text-primary text-3xl">progress_activity</span>
              </div>
            ) : (
              <>
                {/* Editable goal inputs */}
                <div className="space-y-5">
                  {[
                    { key: 'dailyCalorieTarget', label: 'Daily Calories (kcal)' },
                    { key: 'proteinTarget', label: 'Protein (g)' },
                    { key: 'carbsTarget', label: 'Carbohydrates (g)' },
                    { key: 'fatTarget', label: 'Fat (g)' },
                  ].map(({ key, label }) => (
                    <div key={key} className="space-y-1">
                      <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant">{label}</label>
                      <input
                        id={`goal-${key}`}
                        type="number"
                        min="0"
                        value={goals[key]}
                        onChange={(e) => setGoals((prev) => ({ ...prev, [key]: e.target.value }))}
                        className="w-full bg-surface-container-low border-none rounded-[1rem] px-4 py-3 focus:ring-2 focus:ring-primary/20 text-on-surface font-semibold text-lg"
                      />
                    </div>
                  ))}
                </div>

                {/* Macro split preview */}
                <div className="space-y-3 pt-2">
                  <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Macro Split Preview</p>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { label: 'Protein', pct: proteinPct },
                      { label: 'Carbs', pct: carbsPct },
                      { label: 'Fats', pct: fatsPct },
                    ].map((m) => (
                      <div key={m.label} className="bg-surface-container-low rounded-[1rem] p-3 text-center">
                        <span className="block text-xl font-bold font-headline text-on-surface">{m.pct}%</span>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">{m.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  id="btn-update-goals"
                  onClick={handleSave}
                  disabled={saving}
                  className="w-full py-4 bg-gradient-to-r from-primary to-primary-dim text-on-primary rounded-[1rem] font-bold text-lg tracking-tight hover:opacity-90 active:scale-95 transition-all duration-200 shadow-lg shadow-primary/10 mt-4 disabled:opacity-50"
                >
                  {saving ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="material-symbols-outlined animate-spin text-base">progress_activity</span>
                      Saving...
                    </span>
                  ) : 'Update Goals'}
                </button>
              </>
            )}
          </div>

          {/* Encouragement */}
          <div className="p-8 rounded-[1.5rem] bg-primary-container/30 border border-primary-container/50">
            <div className="flex gap-4">
              <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
                lightbulb
              </span>
              <p className="text-sm font-medium text-on-primary-container leading-relaxed">
                Based on your activity level, consistent protein intake supports better energy levels and muscle recovery.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
