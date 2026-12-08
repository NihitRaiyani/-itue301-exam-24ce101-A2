import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  CalendarPlus,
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
          { to: '/book', label: 'Book Appointment', icon: CalendarPlus },
          { to: '/my-appointments', label: 'My Appointments', icon: CalendarCheck },
        ];

  const brandDestination = role === 'doctor' ? '/doctor' : '/book';

  const linkClasses = ({ isActive }) =>
    `inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-150 min-h-[40px] ${
      isActive
        ? 'bg-[#E5C17B]/15 text-[#F6F4EF] border border-[#E5C17B]/35 shadow-sm'
        : 'text-[#A1A1AA] hover:text-[#F6F4EF] hover:bg-white/[0.06] border border-transparent'
    }`;

  return (
    <header className="sticky top-0 z-40 px-4 pt-3 sm:px-6">
      <nav
        aria-label="Primary navigation"
        className="glass-panel max-w-6xl mx-auto px-4 sm:px-5 py-2.5"
      >
        <div className="flex items-center justify-between gap-4">
          <Link
            to={brandDestination}
            className="inline-flex items-center gap-2.5 text-[#F6F4EF] hover:opacity-90 transition-opacity"
          >
            <img src={logoUrl} alt="MediSlot" className="h-8 w-8" />
            <div className="leading-tight">
              <span className="block text-base font-semibold tracking-tight">MediSlot</span>
              <span className="block text-[11px] text-[#A1A1AA] tracking-wide">
                Clinic Booking
              </span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-1.5">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={linkClasses}>
                <Icon className="h-4 w-4 text-[#E5C17B]" aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            {user && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10">
                <div className="text-right leading-tight">
                  <p className="text-xs font-medium text-[#F6F4EF] truncate max-w-[140px]">
                    {user.name}
                  </p>
                  <p className="text-[11px] uppercase tracking-wider text-[#E5C17B]">
                    {role || user.role}
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium text-[#E4E4E7] bg-white/[0.06] hover:bg-white/[0.12] hover:border-[#E5C17B]/35 border border-white/15 transition-all min-h-[40px] cursor-pointer"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center h-10 w-10 rounded-xl bg-white/[0.06] border border-white/15 text-[#F6F4EF] cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden mt-3 pt-3 border-t border-white/10 space-y-2">
            <div className="flex flex-col gap-1">
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={linkClasses}
                >
                  <Icon className="h-4 w-4 text-[#E5C17B]" aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>

            <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-3">
              {user && (
                <div className="leading-tight">
                  <p className="text-sm font-medium text-[#F6F4EF]">{user.name}</p>
                  <p className="text-xs uppercase tracking-wider text-[#E5C17B]">
                    {role || user.role}
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium text-[#E4E4E7] bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 min-h-[40px] cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
