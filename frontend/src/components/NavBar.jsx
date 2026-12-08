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
        ? 'bg-white/15 text-[#F8FAFC] border border-white/20 shadow-sm'
        : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/[0.06] border border-transparent'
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
            className="inline-flex items-center gap-2.5 text-[#F8FAFC] hover:opacity-90 transition-opacity"
          >
            <img src={logoUrl} alt="MediSlot" className="h-8 w-8" />
            <div className="leading-tight">
              <span className="block text-base font-semibold tracking-tight">MediSlot</span>
              <span className="block text-[11px] text-[#94A3B8] tracking-wide">
                Clinic Booking
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1.5">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={linkClasses}>
                <Icon className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>

          {/* User & Logout */}
          <div className="hidden md:flex items-center gap-3">
            {user && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/10">
                <div className="text-right leading-tight">
                  <p className="text-xs font-medium text-[#F8FAFC] truncate max-w-[140px]">
                    {user.name}
                  </p>
                  <p className="text-[11px] uppercase tracking-wider text-[#22D3EE]">
                    {role || user.role}
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium text-[#E2E8F0] bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 transition-colors min-h-[40px] cursor-pointer"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center h-10 w-10 rounded-xl bg-white/[0.06] border border-white/15 text-[#F8FAFC] cursor-pointer"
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
          <div className="md:hidden mt-3 pt-3 border-t border-white/10 space-y-2">
            <div className="flex flex-col gap-1">
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={linkClasses}
                >
                  <Icon className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>

            <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-3">
              {user && (
                <div className="leading-tight">
                  <p className="text-sm font-medium text-[#F8FAFC]">{user.name}</p>
                  <p className="text-xs uppercase tracking-wider text-[#22D3EE]">
                    {role || user.role}
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium text-[#E2E8F0] bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 min-h-[40px] cursor-pointer"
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
