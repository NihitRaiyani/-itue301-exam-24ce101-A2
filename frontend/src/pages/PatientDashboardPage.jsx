import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CalendarCheck,
  CalendarPlus,
  Clock,
  RefreshCw,
  Stethoscope,
  Video,
} from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import GlassCard from '../components/GlassCard';
import GlassButton from '../components/GlassButton';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import AppointmentCard from '../components/AppointmentCard';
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

  // Derived strictly from actual API records
  const totalCount = appointments.length;
  const upcomingAppointments = appointments.filter((a) =>
    ['booked', 'checked-in', 'in-consultation'].includes(a.status)
  );
  const completedCount = appointments.filter((a) => a.status === 'completed').length;
  const availableDoctorsCount = doctors.filter((d) => d.isAvailable !== false).length;

  const nextAppointment =
    [...upcomingAppointments].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    )[0] || null;

  const recentAppointments = appointments.slice(0, 3);

  return (
    <MainLayout>
      <div className="space-y-8">
        <PageHeader
          eyebrow="Patient Overview"
          title={`Welcome back, ${user?.name || 'Patient'}`}
          subtitle="Review your upcoming clinic visit, appointment activity, and quick booking options."
          actions={
            <>
              <GlassButton variant="secondary" onClick={loadDashboard}>
                <RefreshCw className="h-4 w-4 text-[#A0522D]" aria-hidden="true" />
                <span>Refresh</span>
              </GlassButton>
              <Link
                to="/book"
                className="glass-button glass-button-primary inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold min-h-[44px]"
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
            {/* Actual API Statistics Grid */}
            <section aria-label="Appointment statistics" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <GlassCard padding="sm" className="space-y-1">
                <p className="text-xs font-medium text-[#6B6259]">Total Bookings</p>
                <p className="text-2xl font-semibold text-[#191714] tabular-nums">
                  {totalCount}
                </p>
              </GlassCard>

              <GlassCard padding="sm" className="space-y-1">
                <p className="text-xs font-medium text-[#6B6259]">Upcoming Active</p>
                <p className="text-2xl font-semibold text-[#E35336] tabular-nums">
                  {upcomingAppointments.length}
                </p>
              </GlassCard>

              <GlassCard padding="sm" className="space-y-1">
                <p className="text-xs font-medium text-[#6B6259]">Completed Visits</p>
                <p className="text-2xl font-semibold text-emerald-700 tabular-nums">
                  {completedCount}
                </p>
              </GlassCard>

              <GlassCard padding="sm" className="space-y-1">
                <p className="text-xs font-medium text-[#6B6259]">Available Doctors</p>
                <p className="text-2xl font-semibold text-[#A0522D] tabular-nums">
                  {availableDoctorsCount}
                </p>
              </GlassCard>
            </section>

            {/* Next Appointment & Quick Action */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <GlassCard variant="dark" padding="lg" className="lg:col-span-8 flex flex-col justify-between gap-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-[#F4A460]">
                      Next Appointment
                    </p>
                    <h2 className="text-xl font-semibold text-[#FAF8F3] mt-1">
                      {nextAppointment
                        ? nextAppointment.doctorId?.name || 'Scheduled Visit'
                        : 'No upcoming visits scheduled'}
                    </h2>
                  </div>
                  {nextAppointment && <StatusBadge status={nextAppointment.status} />}
                </div>

                {nextAppointment ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 rounded-2xl bg-white/[0.06] border border-white/10 p-4">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-stone-300">
                        Reference
                      </p>
                      <p className="text-sm font-mono font-medium text-[#FAF8F3] mt-1">
                        {nextAppointment.appointmentNo}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-stone-300">
                        Date
                      </p>
                      <p className="text-sm font-medium text-[#FAF8F3] mt-1 tabular-nums inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-[#F4A460]" aria-hidden="true" />
                        <span>{formatDateDDMMYYYY(nextAppointment.date)}</span>
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-stone-300">
                        Time Slot
                      </p>
                      <p className="text-sm font-medium text-[#FAF8F3] mt-1 tabular-nums inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#F4A460]" aria-hidden="true" />
                        <span>{nextAppointment.timeSlot}</span>
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-stone-300">
                        Fee &amp; Mode
                      </p>
                      <p className="text-sm font-semibold text-[#FAF8F3] mt-1 tabular-nums inline-flex items-center gap-1.5">
                        <span>{formatRupees(nextAppointment.fee)}</span>
                        {nextAppointment.visitType === 'video' && (
                          <Video className="h-3.5 w-3.5 text-[#F4A460]" aria-hidden="true" />
                        )}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-stone-300">
                    Book an in-person consultation or video visit to reserve your preferred
                    time slot.
                  </p>
                )}

                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/my-appointments"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-sm font-medium text-[#FAF8F3] transition-colors min-h-[42px]"
                  >
                    <span>Manage Appointments</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </GlassCard>

              <GlassCard variant="warm" padding="lg" className="lg:col-span-4 flex flex-col justify-between gap-5">
                <div className="space-y-2">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E35336]/12 border border-[#E35336]/25 text-[#E35336]">
                    <Stethoscope className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="text-lg font-semibold text-[#191714]">
                    Quick Consultation Booking
                  </h2>
                  <p className="text-sm text-[#6B6259]">
                    Choose from {availableDoctorsCount} available specialists and get 20% off
                    on video visits.
                  </p>
                </div>

                <Link
                  to="/book"
                  className="glass-button glass-button-primary inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold min-h-[46px]"
                >
                  <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                  <span>Book New Slot</span>
                </Link>
              </GlassCard>
            </section>

            {/* Recent Appointments */}
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-[#191714]">
                  Recent Appointments
                </h2>
                <Link
                  to="/my-appointments"
                  className="text-sm font-semibold text-[#A0522D] hover:text-[#E35336] inline-flex items-center gap-1 transition-colors"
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
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {recentAppointments.map((appt) => (
                    <AppointmentCard
                      key={appt._id || appt.appointmentNo}
                      appointmentNo={appt.appointmentNo}
                      doctorName={appt.doctorId?.name || 'Doctor'}
                      date={appt.date}
                      timeSlot={appt.timeSlot}
                      visitType={appt.visitType}
                      status={appt.status}
                      fee={appt.fee}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </MainLayout>
  );
}
