import { useState, useEffect, useCallback } from 'react'
import { getProgress } from '../services/api'
import { useToast } from '../context/ToastContext'

const DAYS_BACK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function getDayLabel(dateStr) {
  const d = new Date(dateStr + 'T12:00:00') // midday avoids timezone shift
  return DAYS_BACK[d.getDay()]
}

const staticInsights = [
  {
    icon: 'eco',
    title: 'Consistent Logging',
    desc: 'Logging meals daily improves goal accuracy by up to 30%. Keep the streak going!',
    isAlert: false,
  },
  {
    icon: 'warning',
    title: 'Protein Target',
    desc: 'Your protein intake has been below target. Consider adding a high-protein snack like Greek yogurt or nuts.',
    isAlert: true,
  },
]

export default function InsightsPage() {
  const { addToast } = useToast()
  const [range, setRange] = useState('7d')
  const [days, setDays] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchProgress = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getProgress(range)
      setDays(data.days || [])
    } catch {
      addToast({ message: 'Could not load progress data.', type: 'error' })
    } finally {
      setLoading(false)
    }
  }, [range]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { fetchProgress() }, [fetchProgress])

  const maxCalories = days.reduce((m, d) => Math.max(m, d.calories), 1)
  const avgCalories = days.length > 0 ? Math.round(days.reduce((s, d) => s + d.calories, 0) / days.length) : 0
  const avgProtein = days.length > 0 ? Math.round(days.reduce((s, d) => s + d.protein, 0) / days.length) : 0
  const avgCarbs = days.length > 0 ? Math.round(days.reduce((s, d) => s + d.carbs, 0) / days.length) : 0

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <header className="mb-12">
        <span className="text-primary font-label text-xs uppercase tracking-[0.2em] font-bold">Progress</span>
        <h1 className="text-5xl font-extrabold text-on-surface font-headline tracking-tighter mt-2">
          Insights & Trends
        </h1>
        <p className="text-on-surface-variant max-w-2xl mt-4 text-lg">
          Your nutrition data synthesized into actionable patterns.
        </p>
      </header>

      {/* Range Toggle */}
      <div className="flex gap-3 mb-10">
        {['7d', '30d'].map((r) => (
          <button
            key={r}
            id={`range-btn-${r}`}
            onClick={() => setRange(r)}
            className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${
              range === r
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
            }`}
          >
            {r === '7d' ? 'Last 7 Days' : 'Last 30 Days'}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Calorie Bar Chart */}
        <section className="md:col-span-8 bg-surface-container-lowest rounded-[2rem] p-8 relative overflow-hidden">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-2xl font-bold font-headline">Calorie Intake</h2>
              <p className="text-on-surface-variant text-sm mt-1">{range === '7d' ? '7-day' : '30-day'} daily breakdown</p>
            </div>
            <div className="text-right">
              <span className="text-4xl font-extrabold font-headline text-primary tracking-tighter">{avgCalories.toLocaleString()}</span>
              <span className="text-on-surface-variant font-label text-sm ml-1">kcal avg</span>
            </div>
          </div>

          {loading ? (
            <div className="h-48 flex items-center justify-center">
              <span className="material-symbols-outlined animate-spin text-primary text-4xl">progress_activity</span>
            </div>
          ) : days.length === 0 ? (
            <div className="h-48 flex flex-col items-center justify-center text-on-surface/30">
              <span className="material-symbols-outlined text-4xl mb-2">bar_chart</span>
              <p className="text-sm">No data yet — start logging meals!</p>
            </div>
          ) : (
            <>
              <div className="flex items-end gap-3 h-48">
                {days.map((d) => {
                  const height = Math.max((d.calories / maxCalories) * 100, 4)
                  return (
                    <div key={d.date} className="flex-1 flex flex-col items-center gap-2 group">
                      <div
                        className="w-full organic-gradient rounded-t-xl rounded-b-sm transition-all duration-500 chart-bar-glow hover:brightness-110 relative"
                        style={{ height: `${height}%` }}
                      >
                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-on-surface text-surface py-1 px-2 rounded-lg text-xs font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                          {d.calories} kcal
                        </div>
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-outline">{getDayLabel(d.date)}</span>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </section>

        {/* Weekly Macros */}
        <section className="md:col-span-4 bg-surface-container-low rounded-[2rem] p-8">
          <h3 className="text-xl font-bold font-headline mb-8">Average Macros</h3>
          <div className="space-y-8">
            {[
              { label: 'Protein', value: avgProtein, goal: 120, color: 'primary' },
              { label: 'Carbs', value: avgCarbs, goal: 250, color: 'secondary' },
            ].map((m) => {
              const pct = m.goal > 0 ? Math.min(Math.round((m.value / m.goal) * 100), 100) : 0
              return (
                <div key={m.label} className="space-y-3">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-on-surface-variant uppercase tracking-widest">{m.label}</span>
                    <span className={`text-${m.color}`}>{m.value}g / {m.goal}g</span>
                  </div>
                  <div className="h-6 bg-surface-container-highest rounded-full overflow-hidden">
                    <div
                      className={`h-full ${m.color === 'primary' ? 'organic-gradient' : `bg-${m.color}`} rounded-full transition-all duration-700`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
          <div className="mt-10 p-5 bg-surface-container-lowest rounded-2xl ghost-border">
            <p className="text-sm italic text-on-surface-variant leading-relaxed">
              "Consistent protein intake around your daily goal accelerates muscle repair and satiety."
            </p>
          </div>
        </section>

        {/* Personalized Insights */}
        <section className="md:col-span-7 space-y-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-2xl font-bold font-headline">Personalized Insights</h3>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {staticInsights.map((item) => (
              <div
                key={item.title}
                className={`bg-white p-6 rounded-[1.5rem] flex items-start gap-5 shadow-sm border group hover:border-opacity-20 transition-all ${
                  item.isAlert ? 'border-error/5 hover:border-error/20' : 'border-primary/5 hover:border-primary/20'
                }`}
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                  item.isAlert ? 'bg-error-container/20 text-error' : 'bg-primary-container/30 text-primary'
                }`}>
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
                    {item.icon}
                  </span>
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-on-surface font-headline">{item.title}</h4>
                  <p className="text-sm text-on-surface-variant mt-1 leading-snug">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Seasonal Focus Card */}
        <section className="md:col-span-5 h-full">
          <div className="relative h-[340px] rounded-[2.5rem] overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/80 to-primary-dim/90" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute bottom-0 left-0 p-10 z-10">
              <span className="bg-white/20 backdrop-blur-md text-white px-3 py-1 rounded-full text-[10px] uppercase font-bold tracking-widest">
                Nutri-Focus
              </span>
              <h3 className="text-white text-3xl font-bold font-headline mt-4 leading-tight">
                Quick Win:<br />Add Leafy Greens
              </h3>
              <p className="text-white/80 text-sm mt-3 max-w-[240px]">
                A handful of spinach or kale adds iron, fiber, and micronutrients with under 20 calories.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
