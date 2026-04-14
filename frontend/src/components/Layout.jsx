import { NavLink, Outlet, useLocation } from 'react-router-dom'

const navItems = [
  { to: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
  { to: '/logger', icon: 'restaurant_menu', label: 'Meal Logger' },
  { to: '/insights', icon: 'insights', label: 'Insights' },
  { to: '/profile', icon: 'person', label: 'Profile' },
]

export default function Layout() {
  const location = useLocation()

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      {/* ── Top Navigation Bar ── */}
      <header className="fixed top-0 w-full z-50 bg-surface/80 backdrop-blur-xl">
        <nav className="flex justify-between items-center px-8 h-20 max-w-7xl mx-auto font-headline tracking-tight">
          <NavLink to="/dashboard" className="text-2xl font-bold text-primary tracking-tighter">
            NutriTrack
          </NavLink>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-10">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `font-medium transition-colors duration-300 ${
                    isActive
                      ? 'text-primary font-bold border-b-2 border-primary pb-1'
                      : 'text-on-surface/60 hover:text-primary'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-4">
            <button className="material-symbols-outlined text-on-surface-variant hover:text-primary transition-colors" aria-label="Notifications">
              notifications
            </button>
            <div className="w-10 h-10 rounded-full overflow-hidden bg-surface-container-high border-2 border-primary/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-primary">person</span>
            </div>
          </div>
        </nav>
      </header>

      {/* ── Page Content ── */}
      <main className="flex-grow pt-28 pb-24 px-6 md:px-8">
        <Outlet />
      </main>

      {/* ── Footer ── */}
      <footer className="w-full py-12 mt-auto bg-surface border-t border-outline-variant/20 flex flex-col items-center gap-6">
        <div className="flex gap-8">
          {['Help Center', 'Privacy Policy', 'Terms of Service'].map((text) => (
            <a
              key={text}
              href="#"
              className="text-on-surface/40 font-label text-xs uppercase tracking-widest hover:text-primary transition-opacity opacity-80 hover:opacity-100"
            >
              {text}
            </a>
          ))}
        </div>
        <p className="text-on-surface/40 font-label text-xs uppercase tracking-widest">
          © {new Date().getFullYear()} NutriTrack Editorial. All rights reserved.
        </p>
      </footer>

      {/* ── Mobile Bottom Navigation ── */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-surface/80 backdrop-blur-lg border-t border-outline-variant/10 flex items-center justify-around z-50">
        {navItems.map((item) => {
          const isActive = location.pathname === item.to
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center ${
                isActive ? 'text-primary' : 'text-on-surface-variant opacity-60'
              }`}
            >
              <span className="material-symbols-outlined">{item.icon}</span>
              <span className="text-[10px] font-bold">{item.label.split(' ')[0]}</span>
            </NavLink>
          )
        })}
      </div>
    </div>
  )
}
