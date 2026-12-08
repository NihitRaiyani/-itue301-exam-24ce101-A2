import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CalendarCheck,
  CalendarPlus,
  CheckCircle2,
  Filter,
  RefreshCw,
} from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import GlassCard from '../components/GlassCard';
import AppointmentCard from '../components/AppointmentCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../hooks/useAuth';
import { cancelAppointment, fetchMyAppointments } from '../services/appointmentService';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'booked', label: 'booked' },
  { value: 'checked-in', label: 'checked-in' },
  { value: 'in-consultation', label: 'in-consultation' },
  { value: 'completed', label: 'completed' },
  { value: 'cancelled', label: 'cancelled' },
];

const VISIT_TYPE_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'in-person', label: 'in-person' },
  { value: 'video', label: 'video' },
];

export default function MyAppointmentsPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('all');
  const [visitTypeFilter, setVisitTypeFilter] = useState('all');

  const [cancellingNo, setCancellingNo] = useState('');
  const [actionError, setActionError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleUnauthorized = useCallback(() => {
    logout();
    navigate('/', { replace: true });
  }, [logout, navigate]);

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchMyAppointments();
      setAppointments(res?.appointments || []);
    } catch (err) {
      if (err.status === 401) {
        handleUnauthorized();
        return;
      }
      setError('Unable to load your appointments. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [handleUnauthorized]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((item) => item.appointmentNo === appointmentNo);
    if (!target) return;

    setActionError('');
    setSuccessMessage('');
    setCancellingNo(appointmentNo);
    try {
      const res = await cancelAppointment(target._id);
      const updated = res?.appointment;
      if (updated) {
        setAppointments((prev) =>
          prev.map((item) => (item._id === target._id ? updated : item))
        );
        setSuccessMessage(
          `Appointment ${updated.appointmentNo} has been cancelled.`
        );
      }
    } catch (err) {
      if (err.status === 401) {
        handleUnauthorized();
        return;
      }
      setActionError(err.message || 'Could not cancel appointment.');
    } finally {
      setCancellingNo('');
    }
  };

  // Client-side combined filtering on already-fetched appointments (no extra API call)
  const filteredAppointments = appointments.filter((item) => {
    const matchesStatus =
      statusFilter === 'all' ||
      String(item.status).toLowerCase() === statusFilter;
    const matchesVisitType =
      visitTypeFilter === 'all' ||
      String(item.visitType).toLowerCase() === visitTypeFilter;
    return matchesStatus && matchesVisitType;
  });

  return (
    <MainLayout>
      <div className="space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#22D3EE]">
              Appointment History
            </p>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F8FAFC] mt-1">
              My Appointments
            </h1>
            <p className="text-sm text-[#94A3B8] mt-1">
              Track visit status, review fees, or cancel upcoming booked slots.
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={loadAppointments}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-[#E2E8F0] transition-colors min-h-[42px] cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Refresh</span>
            </button>
            <Link
              to="/book"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-[#6366F1] hover:bg-[#5558E8] text-white transition-colors min-h-[42px]"
            >
              <CalendarPlus className="h-4 w-4" aria-hidden="true" />
              <span>Book Slot</span>
            </Link>
          </div>
        </header>

        {/* Client-side Combined Dropdown Filters */}
        <GlassCard padding="sm" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm font-medium text-[#E2E8F0]">
            <Filter className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
            <span>Filter Appointments</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full sm:w-auto">
            <div className="flex items-center gap-2">
              <label
                htmlFor="filter-status"
                className="text-xs font-medium text-[#94A3B8] whitespace-nowrap"
              >
                Status
              </label>
              <select
                id="filter-status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="glass-input w-full sm:w-44 rounded-xl px-3 py-2 text-sm min-h-[40px] cursor-pointer"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option
                    key={opt.value}
                    value={opt.value}
                    className="bg-[#101827] text-[#F8FAFC]"
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="filter-visit-type"
                className="text-xs font-medium text-[#94A3B8] whitespace-nowrap"
              >
                Visit type
              </label>
              <select
                id="filter-visit-type"
                value={visitTypeFilter}
                onChange={(e) => setVisitTypeFilter(e.target.value)}
                className="glass-input w-full sm:w-40 rounded-xl px-3 py-2 text-sm min-h-[40px] cursor-pointer"
              >
                {VISIT_TYPE_OPTIONS.map((opt) => (
                  <option
                    key={opt.value}
                    value={opt.value}
                    className="bg-[#101827] text-[#F8FAFC]"
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </GlassCard>

        {successMessage && (
          <div
            role="status"
            className="rounded-xl bg-emerald-500/15 border border-emerald-400/35 px-4 py-3 text-sm text-emerald-200 flex items-center gap-2"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{successMessage}</span>
          </div>
        )}

        {actionError && (
          <div
            role="alert"
            className="rounded-xl bg-rose-500/15 border border-rose-400/35 px-4 py-3 text-sm text-rose-200 flex items-center gap-2"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{actionError}</span>
          </div>
        )}

        {loading ? (
          <GlassCard className="py-14 flex justify-center">
            <LoadingSpinner label="Fetching your appointments..." />
          </GlassCard>
        ) : error ? (
          <GlassCard className="space-y-4">
            <div className="flex items-start gap-3 text-rose-200">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="text-base font-semibold">Error loading appointments</h2>
                <p className="text-sm text-rose-200/80 mt-1">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={loadAppointments}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-[#F8FAFC] cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Try Again</span>
            </button>
          </GlassCard>
        ) : filteredAppointments.length === 0 ? (
          <GlassCard padding="lg" className="text-center space-y-4 py-12">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.06] border border-white/15 text-[#22D3EE]">
              <CalendarCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-[#F8FAFC]">
                {appointments.length === 0
                  ? 'No appointments booked yet'
                  : 'No matching appointments'}
              </h2>
              <p className="text-sm text-[#94A3B8] max-w-md mx-auto">
                {appointments.length === 0
                  ? 'Schedule your first in-person or video consultation with a clinic doctor.'
                  : 'Adjust the status or visit type filters above to view other appointments.'}
              </p>
            </div>
            <div>
              <Link
                to="/book"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#6366F1] hover:bg-[#5558E8] text-white text-sm font-semibold min-h-[44px] transition-colors"
              >
                <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                <span>Book an Appointment</span>
              </Link>
            </div>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredAppointments.map((appt) => (
              <AppointmentCard
                key={appt._id || appt.appointmentNo}
                appointmentNo={appt.appointmentNo}
                doctorName={appt.doctorId?.name || appt.doctorName || 'Doctor'}
                date={appt.date}
                timeSlot={appt.timeSlot}
                visitType={appt.visitType}
                status={appt.status}
                fee={appt.fee}
                onCancel={handleCancel}
                cancelling={cancellingNo === appt.appointmentNo}
              />
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
