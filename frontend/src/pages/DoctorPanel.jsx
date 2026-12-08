import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Clock,
  RefreshCw,
  Stethoscope,
  User,
  Video,
} from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import GlassPanel from '../components/GlassPanel';
import GlassCard from '../components/GlassCard';
import GlassButton from '../components/GlassButton';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import ToastNotification from '../components/ToastNotification';
import { useAuth } from '../hooks/useAuth';
import {
  fetchDoctorAppointments,
  updateAppointmentStatus,
} from '../services/appointmentService';
import { updateDoctor } from '../services/doctorService';
import { formatDateDDMMYYYY, getTodayDateInputValue } from '../utils/dateUtils';
import { formatRupees } from '../utils/feeUtils';

const FILTER_TABS = [
  { key: 'all', label: 'All' },
  { key: 'today', label: "Today's" },
  { key: 'booked', label: 'Booked' },
  { key: 'checked-in', label: 'Checked-in' },
  { key: 'in-consultation', label: 'In-consultation' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

const NEXT_STATUS_MAP = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

export default function DoctorPanel() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [doctorProfile, setDoctorProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [updatingId, setUpdatingId] = useState('');
  const [togglingAvailability, setTogglingAvailability] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const todayIso = getTodayDateInputValue();

  const loadDoctorQueue = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchDoctorAppointments();
      setDoctorProfile(res?.doctor || null);
      setAppointments(res?.appointments || []);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Unable to load doctor schedule.');
    } finally {
      setLoading(false);
    }
  }, [logout, navigate]);

  useEffect(() => {
    loadDoctorQueue();
  }, [loadDoctorQueue]);

  const handleToggleAvailability = async () => {
    if (!doctorProfile?._id) return;
    setTogglingAvailability(true);
    try {
      const nextAvailability = !doctorProfile.isAvailable;
      const res = await updateDoctor(doctorProfile._id, {
        isAvailable: nextAvailability,
      });
      if (res?.doctor) {
        setDoctorProfile(res.doctor);
        setToast({
          message: `Availability updated: ${
            res.doctor.isAvailable ? 'Available for bookings' : 'Currently unavailable'
          }.`,
          type: 'success',
        });
      }
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setToast({
        message: err.message || 'Could not update availability.',
        type: 'error',
      });
    } finally {
      setTogglingAvailability(false);
    }
  };

  const handleAdvanceStatus = async (appointmentId, nextStatus) => {
    if (!nextStatus) return;
    setUpdatingId(appointmentId);
    try {
      const res = await updateAppointmentStatus(appointmentId, nextStatus);
      const updated = res?.appointment;
      if (updated) {
        setAppointments((prev) =>
          prev.map((item) =>
            item._id === appointmentId ? { ...item, status: updated.status } : item
          )
        );
        setToast({
          message: `Appointment ${updated.appointmentNo} updated to "${updated.status}".`,
          type: 'success',
        });
      }
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setToast({
        message: err.message || 'Status update failed.',
        type: 'error',
      });
    } finally {
      setUpdatingId('');
    }
  };

  const todaysAppointments = appointments.filter(
    (item) => String(item.date || '').slice(0, 10) === todayIso
  );
  const activeCount = appointments.filter((item) =>
    ['booked', 'checked-in', 'in-consultation'].includes(item.status)
  ).length;
  const completedCount = appointments.filter((item) => item.status === 'completed').length;

  const visibleAppointments =
    statusFilter === 'all'
      ? appointments
      : statusFilter === 'today'
        ? todaysAppointments
        : appointments.filter((item) => item.status === statusFilter);

  return (
    <MainLayout>
      <div className="space-y-6">
        <PageHeader
          eyebrow="Doctor Workspace"
          title={doctorProfile?.name || user?.name || 'Doctor Panel'}
          subtitle={
            doctorProfile
              ? `${doctorProfile.specialization} · Consultation Fee ${formatRupees(doctorProfile.consultationFee)}`
              : 'Manage patient queue, availability, and consultation status transitions.'
          }
          actions={
            <>
              {doctorProfile && (
                <button
                  type="button"
                  disabled={togglingAvailability}
                  onClick={handleToggleAvailability}
                  className={`glass-button inline-flex items-center gap-2.5 px-4 py-2 text-sm font-semibold min-h-[42px] border cursor-pointer disabled:opacity-50 ${
                    doctorProfile.isAvailable
                      ? 'bg-emerald-500/12 border-emerald-600/30 text-emerald-800 hover:bg-emerald-500/20'
                      : 'bg-stone-500/12 border-stone-400/35 text-stone-700 hover:bg-stone-500/20'
                  }`}
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      doctorProfile.isAvailable ? 'bg-emerald-600' : 'bg-stone-500'
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    {togglingAvailability
                      ? 'Updating...'
                      : doctorProfile.isAvailable
                        ? 'Available for Booking'
                        : 'Marked Unavailable'}
                  </span>
                </button>
              )}

              <GlassButton variant="secondary" onClick={loadDoctorQueue}>
                <RefreshCw className="h-4 w-4 text-[#A0522D]" aria-hidden="true" />
                <span>Refresh Queue</span>
              </GlassButton>
            </>
          }
        />

        {!loading && !error && (
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <GlassPanel tier="primary" padding="sm" className="space-y-1">
              <p className="text-xs font-medium text-[#686057]">Today&apos;s Visits</p>
              <p className="text-2xl font-medium text-[#E35336] tabular-nums">
                {todaysAppointments.length}
              </p>
            </GlassPanel>
            <GlassPanel tier="primary" padding="sm" className="space-y-1">
              <p className="text-xs font-medium text-[#686057]">Active Queue</p>
              <p className="text-2xl font-medium text-[#29251F] tabular-nums">
                {activeCount}
              </p>
            </GlassPanel>
            <GlassPanel tier="primary" padding="sm" className="space-y-1">
              <p className="text-xs font-medium text-[#686057]">Completed</p>
              <p className="text-2xl font-medium text-emerald-700 tabular-nums">
                {completedCount}
              </p>
            </GlassPanel>
            <GlassPanel tier="primary" padding="sm" className="space-y-1">
              <p className="text-xs font-medium text-[#686057]">Total Scheduled</p>
              <p className="text-2xl font-medium text-[#A0522D] tabular-nums">
                {appointments.length}
              </p>
            </GlassPanel>
          </section>
        )}

        <GlassPanel
          tier="secondary"
          className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/80 border border-[#E8E1D6] text-[#E35336]">
              <Stethoscope className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#29251F]">
                Appointment Status Management
              </h2>
              <p className="text-xs text-[#686057] mt-0.5">
                Forward-only clinical flow: Booked → Checked-in → In-consultation → Completed.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {FILTER_TABS.map((tab) => {
              const active = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all min-h-[36px] cursor-pointer ${
                    active
                      ? 'bg-[#29251F] border-[#29251F] text-white'
                      : 'bg-white/70 border-[#E8E1D6] text-[#686057] hover:text-[#29251F] hover:bg-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </GlassPanel>

        {toast.message && (
          <ToastNotification
            message={toast.message}
            type={toast.type}
            onDismiss={() => setToast({ message: '', type: 'success' })}
          />
        )}

        {loading ? (
          <LoadingSkeleton count={4} variant="row" />
        ) : error ? (
          <GlassPanel tier="primary" className="space-y-3">
            <div className="flex items-start gap-3 text-rose-700">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="text-base font-semibold">Unable to fetch appointments</h2>
                <p className="text-sm text-rose-700/85 mt-1">{error}</p>
              </div>
            </div>
          </GlassPanel>
        ) : visibleAppointments.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No appointments in this view"
            description="Patient bookings assigned to your clinic schedule will appear here automatically."
          />
        ) : (
          <div className="space-y-3">
            {visibleAppointments.map((appt) => {
              const nextStatus = NEXT_STATUS_MAP[appt.status];
              const isUpdating = updatingId === appt._id;

              return (
                <GlassCard
                  interactive
                  key={appt._id || appt.appointmentNo}
                  className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-white/80 border border-[#E8E1D6] text-xs font-mono font-medium text-[#29251F] tabular-nums">
                        {appt.appointmentNo}
                      </span>
                      <StatusBadge status={appt.status} />
                      {appt.visitType === 'video' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E35336]/10 border border-[#E35336]/25 text-[11px] font-semibold uppercase text-[#C8442B]">
                          <Video className="h-3 w-3 text-[#E35336]" aria-hidden="true" />
                          VIDEO
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-[#29251F]">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <User className="h-4 w-4 text-[#A0522D]" aria-hidden="true" />
                        <span>{appt.patientId?.name || 'Patient'}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[#686057] tabular-nums">
                        <Calendar className="h-4 w-4 text-[#A0522D]" aria-hidden="true" />
                        <span>{formatDateDDMMYYYY(appt.date)}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[#686057] tabular-nums">
                        <Clock className="h-4 w-4 text-[#E35336]" aria-hidden="true" />
                        <span>{appt.timeSlot}</span>
                      </span>
                      <span className="font-semibold text-[#29251F] tabular-nums">
                        {formatRupees(appt.fee)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {nextStatus ? (
                      <GlassButton
                        variant="primary"
                        size="sm"
                        loading={isUpdating}
                        onClick={() => handleAdvanceStatus(appt._id, nextStatus)}
                      >
                        <span>
                          {isUpdating ? 'Updating...' : `Mark ${nextStatus}`}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </GlassButton>
                    ) : (
                      <span className="text-xs text-[#686057] italic">
                        No further transitions
                      </span>
                    )}
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
