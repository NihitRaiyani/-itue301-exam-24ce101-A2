import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Calendar,
  CalendarCheck,
  CalendarPlus,
  CheckCircle2,
  Clock,
  RefreshCw,
  Stethoscope,
  UserCheck,
  Video,
} from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import GlassPanel from '../components/GlassPanel';
import GlassButton from '../components/GlassButton';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import ToastNotification from '../components/ToastNotification';
import { useAuth } from '../hooks/useAuth';
import { fetchMyAppointments } from '../services/appointmentService';
import { fetchDoctors } from '../services/doctorService';
import { formatDateDDMMYYYY } from '../utils/dateUtils';
import { formatRupees } from '../utils/feeUtils';

export default function PatientDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [apptRes, docRes] = await Promise.all([
        fetchMyAppointments(),
        fetchDoctors(),
      ]);
      setAppointments(apptRes?.appointments || []);
      setDoctors(docRes?.doctors || []);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError('Unable to load your dashboard overview. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [logout, navigate]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const firstName = String(user?.name || 'Patient').trim().split(' ')[0];

  // Derived strictly from real backend API data
  const totalBookings = appointments.length;
  const upcomingAppointments = appointments.filter((a) =>
    ['booked', 'checked-in', 'in-consultation'].includes(a.status)
  );
  const completedVisits = appointments.filter((a) => a.status === 'completed').length;
  const availableDoctors = doctors.filter((d) => d.isAvailable !== false).length;

  const nextAppointment =
    [...upcomingAppointments].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    )[0] || null;

  const recentAppointments = appointments.slice(0, 5);

  const statItems = [
    {
      label: 'Total Bookings',
      value: totalBookings,
      icon: CalendarCheck,
      accent: 'text-[#29251F]',
      iconBg: 'bg-white/80 text-[#A0522D]',
    },
    {
      label: 'Upcoming Active',
      value: upcomingAppointments.length,
      icon: Activity,
      accent: 'text-[#E35336]',
      iconBg: 'bg-[#E35336]/10 text-[#E35336]',
    },
    {
      label: 'Completed Visits',
      value: completedVisits,
      icon: CheckCircle2,
      accent: 'text-emerald-700',
      iconBg: 'bg-emerald-500/10 text-emerald-700',
    },
    {
      label: 'Available Doctors',
      value: availableDoctors,
      icon: Stethoscope,
      accent: 'text-[#A0522D]',
      iconBg: 'bg-[#F5F5DC]/85 text-[#A0522D]',
    },
  ];

  return (
    <MainLayout>
      <div className="space-y-7">
        {/* A. Editorial Top Header */}
        <PageHeader
          eyebrow="PATIENT OVERVIEW"
          title={`Welcome back, ${firstName}.`}
          subtitle="Your healthcare journey, organized in one place."
          actions={
            <>
              <GlassButton variant="secondary" onClick={loadDashboard}>
                <RefreshCw className="h-4 w-4 text-[#A0522D]" aria-hidden="true" />
                <span>Refresh</span>
              </GlassButton>
              <Link
                to="/book"
                className="glass-button glass-button-primary inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold min-h-[42px]"
              >
                <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                <span>Book Appointment</span>
              </Link>
            </>
          }
        />

        {error && (
          <ToastNotification
            message={error}
            type="error"
            onDismiss={() => setError('')}
            duration={0}
          />
        )}

        {loading ? (
          <LoadingSkeleton count={3} />
        ) : (
          <>
            {/* B. Four Compact Glass Statistics Panels */}
            <section
              aria-label="Appointment statistics"
              className="grid grid-cols-2 lg:grid-cols-4 gap-4"
            >
              {statItems.map(({ label, value, icon: Icon, accent, iconBg }) => (
                <GlassPanel key={label} tier="primary" padding="sm" className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#686057]">{label}</span>
                    <span
                      className={`h-7 w-7 rounded-lg border border-[#E8E1D6] flex items-center justify-center ${iconBg}`}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#E8E1D6]/80 flex items-baseline justify-between">
                    <p className={`text-3xl font-medium tracking-tight tabular-nums ${accent}`}>
                      {value}
                    </p>
                  </div>
                </GlassPanel>
              ))}
            </section>

            {/* C. Featured Digital Booking Pass & D. Quick Booking Panel */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <GlassPanel
                tier="elevated"
                padding="lg"
                className="lg:col-span-8 flex flex-col justify-between gap-6 relative overflow-hidden"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E8E1D6] pb-4">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-widest text-[#A0522D]">
                      Next Appointment
                    </p>
                    <h2 className="text-xl font-medium tracking-tight text-[#29251F]">
                      {nextAppointment
                        ? nextAppointment.doctorId?.name || 'Scheduled Doctor'
                        : 'No upcoming appointment'}
                    </h2>
                    {nextAppointment?.doctorId?.specialization && (
                      <p className="text-sm text-[#686057]">
                        {nextAppointment.doctorId.specialization}
                      </p>
                    )}
                  </div>

                  {nextAppointment ? (
                    <div className="flex flex-col items-end gap-2">
                      <StatusBadge status={nextAppointment.status} />
                      <span className="text-xs font-mono text-[#686057] tabular-nums">
                        {nextAppointment.appointmentNo}
                      </span>
                    </div>
                  ) : (
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#F5F5DC]/80 border border-[#E8E1D6] text-[#686057]">
                      Ready to book
                    </span>
                  )}
                </div>

                {nextAppointment ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 rounded-2xl bg-white/55 border border-[#E8E1D6] p-4">
                    <div>
                      <p className="text-[11px] text-[#686057]">Date</p>
                      <p className="text-sm font-semibold text-[#29251F] mt-1 tabular-nums inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-[#A0522D]" aria-hidden="true" />
                        <span>{formatDateDDMMYYYY(nextAppointment.date)}</span>
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#686057]">Time</p>
                      <p className="text-sm font-semibold text-[#29251F] mt-1 tabular-nums inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#E35336]" aria-hidden="true" />
                        <span>{nextAppointment.timeSlot}</span>
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#686057]">Visit Type</p>
                      <p className="text-sm font-semibold text-[#29251F] mt-1 inline-flex items-center gap-1.5 capitalize">
                        {nextAppointment.visitType === 'video' ? (
                          <>
                            <Video className="h-3.5 w-3.5 text-[#E35336]" aria-hidden="true" />
                            <span>Video</span>
                          </>
                        ) : (
                          <>
                            <UserCheck className="h-3.5 w-3.5 text-[#A0522D]" aria-hidden="true" />
                            <span>In-Person</span>
                          </>
                        )}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#686057]">Fee</p>
                      <p className="text-sm font-semibold text-[#29251F] mt-1 tabular-nums">
                        {formatRupees(nextAppointment.fee)}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-[#686057] leading-relaxed">
                    You do not have an active upcoming appointment. Reserve a slot with any
                    available clinic specialist to generate your digital booking pass.
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <span className="text-xs text-[#686057]">
                    {nextAppointment
                      ? 'Present your appointment reference at clinic reception or join via video.'
                      : `${availableDoctors} doctors currently accepting bookings.`}
                  </span>
                  <Link
                    to="/my-appointments"
                    className="glass-button glass-button-secondary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold min-h-[38px]"
                  >
                    <span>Manage Visits</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#A0522D]" aria-hidden="true" />
                  </Link>
                </div>
              </GlassPanel>

              {/* D. Complementary Secondary Glass Quick Booking Panel */}
              <GlassPanel
                tier="secondary"
                padding="lg"
                className="lg:col-span-4 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/85 border border-[#E8E1D6] text-[#E35336] shadow-sm">
                    <Stethoscope className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="text-lg font-medium tracking-tight text-[#29251F]">
                    Quick Consultation Booking
                  </h2>
                  <p className="text-sm text-[#686057] leading-relaxed">
                    Choose from {availableDoctors} available specialists with instant slot
                    confirmation.
                  </p>
                  <div className="rounded-xl bg-white/60 border border-[#E8E1D6] p-3 flex items-start gap-2.5">
                    <Video className="h-4 w-4 text-[#E35336] shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="text-xs text-[#29251F] leading-relaxed">
                      <strong>Video Consultations:</strong> Receive an automatic 20% fee
                      reduction on any doctor&apos;s standard consultation fee.
                    </p>
                  </div>
                </div>

                <Link
                  to="/book"
                  className="glass-button glass-button-primary inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold min-h-[44px]"
                >
                  <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                  <span>Book New Slot</span>
                </Link>
              </GlassPanel>
            </section>

            {/* E. Recent Appointments Structured Glass List */}
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-medium tracking-tight text-[#29251F]">
                  Recent Appointments
                </h2>
                <Link
                  to="/my-appointments"
                  className="text-xs font-semibold text-[#A0522D] hover:text-[#E35336] inline-flex items-center gap-1 transition-colors"
                >
                  <span>View all</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              {recentAppointments.length === 0 ? (
                <EmptyState
                  icon={CalendarCheck}
                  title="No recent appointments"
                  description="Your booked and completed clinic visits will appear here once scheduled."
                  action={
                    <Link
                      to="/book"
                      className="glass-button glass-button-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold min-h-[44px]"
                    >
                      <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                      <span>Schedule First Visit</span>
                    </Link>
                  }
                />
              ) : (
                <GlassPanel tier="primary" padding="none" className="overflow-hidden">
                  <div className="divide-y divide-[#E8E1D6]">
                    {recentAppointments.map((appt) => (
                      <div
                        key={appt._id || appt.appointmentNo}
                        className="px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/45 transition-colors"
                      >
                        <div className="flex items-start sm:items-center gap-3 min-w-0">
                          <span className="h-9 w-9 shrink-0 rounded-xl bg-[#F5F5DC]/80 border border-[#E8E1D6] text-[#A0522D] flex items-center justify-center">
                            {appt.visitType === 'video' ? (
                              <Video className="h-4 w-4 text-[#E35336]" aria-hidden="true" />
                            ) : (
                              <Stethoscope className="h-4 w-4" aria-hidden="true" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#29251F] truncate">
                              {appt.doctorId?.name || 'Doctor'}
                            </p>
                            <p className="text-xs text-[#686057] font-mono tabular-nums">
                              {appt.appointmentNo}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 sm:gap-5 text-xs">
                          <span className="text-[#29251F] font-medium tabular-nums">
                            {formatDateDDMMYYYY(appt.date)} · {appt.timeSlot}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-white/75 border border-[#E8E1D6] font-medium text-[#686057] capitalize">
                            {appt.visitType}
                          </span>
                          <StatusBadge status={appt.status} />
                        </div>
                      </div>
                    ))}
                  </div>
                </GlassPanel>
              )}
            </section>
          </>
        )}
      </div>
    </MainLayout>
  );
}
