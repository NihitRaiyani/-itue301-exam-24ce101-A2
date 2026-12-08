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

export default function GlassNavbar() {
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
          { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
          { to: '/book', label: 'Book Appointment', icon: CalendarPlus },
          { to: '/my-appointments', label: 'My Appointments', icon: CalendarCheck },
        ];

  const brandDestination = role === 'doctor' ? '/doctor' : '/dashboard';

  const linkClasses = ({ isActive }) =>
    `inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm transition-all duration-150 min-h-[38px] ${
      isActive
        ? 'bg-white/90 text-[#29251F] border border-[#E8E1D6] shadow-sm font-semibold'
        : 'text-[#686057] hover:text-[#29251F] hover:bg-white/50 border border-transparent font-medium'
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
            className="inline-flex items-center gap-2.5 text-[#29251F] hover:opacity-90 transition-opacity"
          >
            <img src={logoUrl} alt="MediSlot" className="h-8 w-8 rounded-xl shadow-sm" />
            <div className="leading-tight">
              <span className="block text-sm font-semibold tracking-tight text-[#29251F]">
                MEDISLOT
              </span>
              <span className="block text-[11px] text-[#686057]">Clinic Platform</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1 p-1 rounded-2xl bg-[#F2EFE8]/65 border border-[#E8E1D6]/70">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={linkClasses}>
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`h-4 w-4 ${isActive ? 'text-[#E35336]' : 'text-[#82796F]'}`}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>

          {/* User Profile & Sign Out */}
          <div className="hidden md:flex items-center gap-2.5">
            {user && (
              <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-white/55 border border-[#E8E1D6]">
                <span className="h-6 w-6 rounded-full bg-[#E35336]/12 border border-[#E35336]/25 text-[#A0522D] text-xs font-semibold flex items-center justify-center">
                  {String(user.name || 'U').charAt(0).toUpperCase()}
                </span>
                <div className="leading-tight">
                  <p className="text-xs font-semibold text-[#29251F] truncate max-w-[130px]">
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
              className="glass-button glass-button-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold min-h-[38px] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5 text-[#A0522D]" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>

          {/* Mobile Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center h-10 w-10 rounded-xl bg-white/75 border border-[#E8E1D6] text-[#29251F] cursor-pointer"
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
          <div className="md:hidden mt-3 pt-3 border-t border-[#E8E1D6] space-y-2 animate-page-enter">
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

            <div className="pt-2 border-t border-[#E8E1D6] flex items-center justify-between gap-3">
              {user && (
                <div className="leading-tight">
                  <p className="text-sm font-semibold text-[#29251F]">{user.name}</p>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#A0522D]">
                    {role || user.role}
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={handleLogout}
                className="glass-button glass-button-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold min-h-[38px] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5 text-[#A0522D]" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
