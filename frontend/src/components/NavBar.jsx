import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  CalendarPlus,
  LayoutDashboard,
  LogOut,
  Menu,
  Stethoscope,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import logoUrl from '../assets/medislot-logo.svg';

export default function NavBar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    navigate('/', { replace: true });
  };

  const navItems =
    role === 'doctor'
      ? [{ to: '/doctor', label: 'Doctor Panel', icon: Stethoscope }]
      : [
          { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { to: '/book', label: 'Book Appointment', icon: CalendarPlus },
          { to: '/my-appointments', label: 'My Appointments', icon: CalendarCheck },
        ];

  const brandDestination = role === 'doctor' ? '/doctor' : '/dashboard';

  const linkClasses = ({ isActive }) =>
    `inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-150 min-h-[40px] ${
      isActive
        ? 'bg-[#E35336]/12 text-[#191714] border border-[#E35336]/25 shadow-sm font-semibold'
        : 'text-[#6B6259] hover:text-[#191714] hover:bg-[#191714]/[0.04] border border-transparent'
    }`;

  return (
    <header className="sticky top-0 z-40 px-4 pt-3 sm:px-6">
      <nav
        aria-label="Primary navigation"
        className="glass-navbar max-w-6xl mx-auto px-4 sm:px-5 py-2.5"
      >
        <div className="flex items-center justify-between gap-4">
          <Link
            to={brandDestination}
            className="inline-flex items-center gap-2.5 text-[#191714] hover:opacity-90 transition-opacity"
          >
            <img src={logoUrl} alt="MediSlot" className="h-8 w-8" />
            <div className="leading-tight">
              <span className="block text-base font-semibold tracking-tight text-[#191714]">
                MediSlot
              </span>
              <span className="block text-[11px] text-[#6B6259] tracking-wide">
                Clinic Care
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1.5">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={linkClasses}>
                <Icon className="h-4 w-4 text-[#E35336]" aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>

          {/* Profile & Sign Out */}
          <div className="hidden md:flex items-center gap-3">
            {user && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F5F5DC]/75 border border-[#A0522D]/12">
                <div className="text-right leading-tight">
                  <p className="text-xs font-semibold text-[#191714] truncate max-w-[140px]">
                    {user.name}
                  </p>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A0522D]">
                    {role || user.role}
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="glass-button glass-button-secondary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium min-h-[40px] cursor-pointer"
            >
              <LogOut className="h-4 w-4 text-[#A0522D]" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center h-10 w-10 rounded-xl bg-white/75 border border-[#A0522D]/15 text-[#191714] cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden mt-3 pt-3 border-t border-[#A0522D]/12 space-y-2 animate-page-enter">
            <div className="flex flex-col gap-1">
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={linkClasses}
                >
                  <Icon className="h-4 w-4 text-[#E35336]" aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>

            <div className="pt-2 border-t border-[#A0522D]/12 flex items-center justify-between gap-3">
              {user && (
                <div className="leading-tight">
                  <p className="text-sm font-semibold text-[#191714]">{user.name}</p>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#A0522D]">
                    {role || user.role}
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={handleLogout}
                className="glass-button glass-button-secondary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium min-h-[40px] cursor-pointer"
              >
                <LogOut className="h-4 w-4 text-[#A0522D]" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
