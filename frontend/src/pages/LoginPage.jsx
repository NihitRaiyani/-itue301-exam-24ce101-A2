import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Lock, Mail, Phone, ShieldCheck, Stethoscope, User, Video } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import GlassCard from '../components/GlassCard';
import FormInput from '../components/FormInput';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../hooks/useAuth';
import { loginUser, registerUser } from '../services/authService';
import { validateAuthForm } from '../utils/validation';
import logoUrl from '../assets/medislot-logo.svg';

export default function LoginPage() {
  const { isAuthenticated, role, loading, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading MediSlot..." />;
  }

  if (isAuthenticated) {
    return <Navigate to={role === 'doctor' ? '/doctor' : '/book'} replace />;
  }

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setFieldErrors({});
    setApiError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');

    const validation = validateAuthForm({
      mode,
      name,
      email,
      phone,
      password,
      confirmPassword,
    });

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const response =
        mode === 'login'
          ? await loginUser({ email: email.trim(), password })
          : await registerUser({
              name: name.trim(),
              email: email.trim(),
              phone: phone.trim(),
              password,
            });

      login(response);
      const targetRoute = response?.user?.role === 'doctor' ? '/doctor' : '/book';
      navigate(targetRoute, { replace: true });
    } catch (err) {
      setApiError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Brand & Feature Overview */}
        <section className="lg:col-span-6 space-y-6 px-1">
          <div className="inline-flex items-center gap-3">
            <img src={logoUrl} alt="MediSlot" className="h-11 w-11" />
            <div>
              <span className="block text-xl font-semibold tracking-tight text-[#F8FAFC]">
                MediSlot
              </span>
              <span className="block text-xs uppercase tracking-widest text-[#22D3EE]">
                Clinic Appointment System
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#F8FAFC] leading-tight">
              Effortless clinic scheduling, designed with clarity.
            </h1>
            <p className="text-sm sm:text-base text-[#94A3B8] leading-relaxed max-w-lg">
              Reserve in-person clinic visits or video consultations with real-time slot
              availability, transparent fee calculation, and instant appointment tracking.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <GlassCard padding="sm" className="space-y-1.5">
              <Stethoscope className="h-4 w-4 text-[#818CF8]" aria-hidden="true" />
              <p className="text-xs font-semibold text-[#F8FAFC]">Specialist Care</p>
              <p className="text-xs text-[#94A3B8]">Browse doctors by department & slot.</p>
            </GlassCard>

            <GlassCard padding="sm" className="space-y-1.5">
              <Video className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
              <p className="text-xs font-semibold text-[#F8FAFC]">Video Visits</p>
              <p className="text-xs text-[#94A3B8]">20% telehealth fee reduction applied live.</p>
            </GlassCard>

            <GlassCard padding="sm" className="space-y-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              <p className="text-xs font-semibold text-[#F8FAFC]">Role Protected</p>
              <p className="text-xs text-[#94A3B8]">Dedicated patient & doctor portals.</p>
            </GlassCard>
          </div>
        </section>

        {/* Auth Glass Panel */}
        <section className="lg:col-span-6">
          <GlassCard padding="lg" className="w-full max-w-md mx-auto">
            {/* Segmented Mode Switcher */}
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="grid grid-cols-2 p-1 rounded-xl bg-white/[0.05] border border-white/10 mb-6"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => switchMode('login')}
                className={`py-2 rounded-lg text-sm font-medium transition-all min-h-[40px] cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white/15 text-[#F8FAFC] shadow-sm'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                onClick={() => switchMode('register')}
                className={`py-2 rounded-lg text-sm font-medium transition-all min-h-[40px] cursor-pointer ${
                  mode === 'register'
                    ? 'bg-white/15 text-[#F8FAFC] shadow-sm'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                Create Account
              </button>
            </div>

            <div className="mb-5">
              <h2 className="text-xl font-semibold text-[#F8FAFC]">
                {mode === 'login' ? 'Welcome back' : 'Register as a patient'}
              </h2>
              <p className="text-sm text-[#94A3B8] mt-1">
                {mode === 'login'
                  ? 'Sign in with your patient or doctor account.'
                  : 'Create your MediSlot patient profile to book appointments.'}
              </p>
            </div>

            {apiError && (
              <div
                role="alert"
                className="mb-4 rounded-xl bg-rose-500/15 border border-rose-400/35 px-3.5 py-2.5 text-sm text-rose-200"
              >
                {apiError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {mode === 'register' && (
                <>
                  <FormInput
                    id="auth-name"
                    name="name"
                    label="Full Name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nihit Raiyani"
                    icon={User}
                    error={fieldErrors.name}
                    autoComplete="name"
                    required
                  />

                  <FormInput
                    id="auth-phone"
                    name="phone"
                    label="Phone Number"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    icon={Phone}
                    error={fieldErrors.phone}
                    helperText="10-digit mobile number"
                    autoComplete="tel"
                    required
                  />
                </>
              )}

              <FormInput
                id="auth-email"
                name="email"
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                icon={Mail}
                error={fieldErrors.email}
                autoComplete="email"
                required
              />

              <FormInput
                id="auth-password"
                name="password"
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                icon={Lock}
                error={fieldErrors.password}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
              />

              {mode === 'register' && (
                <FormInput
                  id="auth-confirm-password"
                  name="confirmPassword"
                  label="Confirm Password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  icon={Lock}
                  error={fieldErrors.confirmPassword}
                  autoComplete="new-password"
                  required
                />
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#6366F1] hover:bg-[#5558E8] active:scale-[0.99] text-white font-semibold text-sm py-3 px-4 min-h-[46px] shadow-lg shadow-indigo-500/25 transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {submitting ? (
                  <>
                    <LoadingSpinner size="sm" />
                    <span>{mode === 'login' ? 'Signing in...' : 'Creating account...'}</span>
                  </>
                ) : (
                  <span>{mode === 'login' ? 'Sign In' : 'Create Patient Account'}</span>
                )}
              </button>
            </form>
          </GlassCard>
        </section>
      </div>
    </AuthLayout>
  );
}
