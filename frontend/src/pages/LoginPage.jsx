import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Stethoscope,
  User,
  Video,
} from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import GlassCard from '../components/GlassCard';
import GlassInput from '../components/GlassInput';
import GlassButton from '../components/GlassButton';
import LoadingSpinner from '../components/LoadingSpinner';
import ToastNotification from '../components/ToastNotification';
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
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading MediSlot..." />;
  }

  if (isAuthenticated) {
    return <Navigate to={role === 'doctor' ? '/doctor' : '/dashboard'} replace />;
  }

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setFieldErrors({});
    setApiError('');
    setSuccessMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    setSuccessMsg('');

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

      setSuccessMsg(
        mode === 'login'
          ? 'Signed in successfully. Opening your workspace...'
          : 'Account created. Opening your MediSlot dashboard...'
      );
      login(response);
      const targetRoute = response?.user?.role === 'doctor' ? '/doctor' : '/dashboard';
      navigate(targetRoute, { replace: true });
    } catch (err) {
      setApiError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Luxury Brand & Capabilities Overview */}
        <section className="lg:col-span-6 space-y-6 px-1">
          <div className="inline-flex items-center gap-3">
            <img src={logoUrl} alt="MediSlot" className="h-11 w-11 shadow-sm rounded-xl" />
            <div>
              <span className="block text-xl font-semibold tracking-tight text-[#191714]">
                MediSlot
              </span>
              <span className="block text-xs font-semibold uppercase tracking-widest text-[#A0522D]">
                Precision Clinic Scheduling
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[#191714] leading-[1.14]">
              Thoughtful clinic care, scheduled with calm clarity.
            </h1>
            <p className="text-sm sm:text-base text-[#6B6259] leading-relaxed max-w-lg">
              Reserve in-person consultations or video visits with verified clinic specialists,
              transparent fee calculation, and real-time slot protection.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
            <GlassCard interactive padding="sm" variant="warm" className="space-y-1.5">
              <Stethoscope className="h-4 w-4 text-[#E35336]" aria-hidden="true" />
              <p className="text-xs font-semibold text-[#191714]">Verified Doctors</p>
              <p className="text-xs text-[#6B6259]">Live specialist availability &amp; slots.</p>
            </GlassCard>

            <GlassCard interactive padding="sm" variant="warm" className="space-y-1.5">
              <Video className="h-4 w-4 text-[#A0522D]" aria-hidden="true" />
              <p className="text-xs font-semibold text-[#191714]">Video Visits</p>
              <p className="text-xs text-[#6B6259]">20% telehealth fee reduction live.</p>
            </GlassCard>

            <GlassCard interactive padding="sm" variant="warm" className="space-y-1.5">
              <CalendarCheck className="h-4 w-4 text-[#E35336]" aria-hidden="true" />
              <p className="text-xs font-semibold text-[#191714]">Instant Tracking</p>
              <p className="text-xs text-[#6B6259]">Live queue status &amp; easy cancellation.</p>
            </GlassCard>
          </div>

          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#6B6259]">
            <ShieldCheck className="h-4 w-4 text-[#A0522D]" aria-hidden="true" />
            <span>Role-protected patient and doctor workspaces secured with JWT.</span>
          </div>
        </section>

        {/* Frosted Glass Auth Panel */}
        <section className="lg:col-span-6">
          <GlassCard variant="panel" padding="lg" className="w-full max-w-md mx-auto">
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="grid grid-cols-2 p-1 rounded-2xl bg-[#F5F5DC]/75 border border-[#A0522D]/12 mb-6"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => switchMode('login')}
                className={`py-2.5 rounded-xl text-sm font-medium transition-all min-h-[40px] cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-[#191714] shadow-sm font-semibold'
                    : 'text-[#6B6259] hover:text-[#191714]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                onClick={() => switchMode('register')}
                className={`py-2.5 rounded-xl text-sm font-medium transition-all min-h-[40px] cursor-pointer ${
                  mode === 'register'
                    ? 'bg-white text-[#191714] shadow-sm font-semibold'
                    : 'text-[#6B6259] hover:text-[#191714]'
                }`}
              >
                Create Account
              </button>
            </div>

            <div className="mb-5">
              <h2 className="text-xl font-semibold text-[#191714]">
                {mode === 'login' ? 'Welcome back' : 'Create patient account'}
              </h2>
              <p className="text-sm text-[#6B6259] mt-1">
                {mode === 'login'
                  ? 'Sign in with your patient or doctor credentials.'
                  : 'Register to book in-person and video clinic visits.'}
              </p>
            </div>

            {successMsg && (
              <div className="mb-4">
                <ToastNotification message={successMsg} type="success" duration={0} />
              </div>
            )}

            {apiError && (
              <div className="mb-4">
                <ToastNotification
                  message={apiError}
                  type="error"
                  onDismiss={() => setApiError('')}
                  duration={0}
                />
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {mode === 'register' && (
                <>
                  <GlassInput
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

                  <GlassInput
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

              <GlassInput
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

              <GlassInput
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
                <GlassInput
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

              <GlassButton
                type="submit"
                variant="primary"
                size="lg"
                loading={submitting}
                className="w-full mt-2"
              >
                {submitting
                  ? mode === 'login'
                    ? 'Signing in...'
                    : 'Creating account...'
                  : mode === 'login'
                    ? 'Sign In'
                    : 'Create Patient Account'}
              </GlassButton>
            </form>
          </GlassCard>
        </section>
      </div>
    </AuthLayout>
  );
}
