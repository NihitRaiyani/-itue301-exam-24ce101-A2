import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CalendarCheck, CalendarPlus, Filter, RefreshCw } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import GlassCard from '../components/GlassCard';
import GlassButton from '../components/GlassButton';
import GlassDropdown from '../components/GlassDropdown';
import GlassModal from '../components/GlassModal';
import PageHeader from '../components/PageHeader';
import AppointmentCard from '../components/AppointmentCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import ToastNotification from '../components/ToastNotification';
import { useAuth } from '../hooks/useAuth';
import { cancelAppointment, fetchMyAppointments } from '../services/appointmentService';
import { formatDateDDMMYYYY } from '../utils/dateUtils';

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

  const [pendingCancelAppt, setPendingCancelAppt] = useState(null);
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

  const requestCancel = (appointmentNo) => {
    const target = appointments.find((item) => item.appointmentNo === appointmentNo);
    if (target) {
      setPendingCancelAppt(target);
    }
  };

  const confirmCancel = async () => {
    if (!pendingCancelAppt) return;
    const target = pendingCancelAppt;
    setPendingCancelAppt(null);

    setActionError('');
    setSuccessMessage('');
    setCancellingNo(target.appointmentNo);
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
        <PageHeader
          eyebrow="Appointment History"
          title="My Appointments"
          subtitle="Track visit status, review fees, or cancel upcoming booked slots."
          actions={
            <>
              <GlassButton variant="secondary" onClick={loadAppointments}>
                <RefreshCw className="h-4 w-4 text-[#A0522D]" aria-hidden="true" />
                <span>Refresh</span>
              </GlassButton>
              <Link
                to="/book"
                className="glass-button glass-button-primary inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold min-h-[44px]"
              >
                <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                <span>Book Slot</span>
              </Link>
            </>
          }
        />

        {/* Combined Client-Side Glass Dropdown Filters */}
        <GlassCard
          variant="warm"
          padding="sm"
          className="relative z-20 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-2 text-sm font-medium text-[#191714]">
            <Filter className="h-4 w-4 text-[#E35336]" aria-hidden="true" />
            <span>Filter Appointments</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full sm:w-auto">
            <GlassDropdown
              id="filter-status"
              label="Status"
              value={statusFilter}
              onChange={setStatusFilter}
              options={STATUS_OPTIONS}
            />

            <GlassDropdown
              id="filter-visit-type"
              label="Visit type"
              value={visitTypeFilter}
              onChange={setVisitTypeFilter}
              options={VISIT_TYPE_OPTIONS}
            />
          </div>
        </GlassCard>

        {successMessage && (
          <ToastNotification
            message={successMessage}
            type="success"
            onDismiss={() => setSuccessMessage('')}
          />
        )}

        {actionError && (
          <ToastNotification
            message={actionError}
            type="error"
            onDismiss={() => setActionError('')}
            duration={0}
          />
        )}

        {loading ? (
          <LoadingSkeleton count={3} />
        ) : error ? (
          <GlassCard className="space-y-4">
            <div className="flex items-start gap-3 text-rose-700">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="text-base font-semibold">Error loading appointments</h2>
                <p className="text-sm text-rose-700/85 mt-1">{error}</p>
              </div>
            </div>
            <GlassButton variant="secondary" onClick={loadAppointments}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Try Again</span>
            </GlassButton>
          </GlassCard>
        ) : filteredAppointments.length === 0 ? (
          <EmptyState
            icon={CalendarCheck}
            title={
              appointments.length === 0
                ? 'No appointments booked yet'
                : 'No matching appointments'
            }
            description={
              appointments.length === 0
                ? 'Schedule your first in-person or video consultation with a clinic doctor.'
                : 'Adjust the status or visit type filters above to view other appointments.'
            }
            action={
              <Link
                to="/book"
                className="glass-button glass-button-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold min-h-[44px]"
              >
                <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                <span>Book an Appointment</span>
              </Link>
            }
          />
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
                onCancel={requestCancel}
                cancelling={cancellingNo === appt.appointmentNo}
              />
            ))}
          </div>
        )}

        {/* Cancellation Confirmation Modal */}
        <GlassModal
          open={Boolean(pendingCancelAppt)}
          onClose={() => setPendingCancelAppt(null)}
          title="Cancel Appointment?"
          description="Cancelling frees your reserved clinic slot for other patients."
          footer={
            <>
              <GlassButton
                variant="secondary"
                onClick={() => setPendingCancelAppt(null)}
              >
                Keep Appointment
              </GlassButton>
              <GlassButton variant="danger" onClick={confirmCancel}>
                Yes, Cancel Appointment
              </GlassButton>
            </>
          }
        >
          {pendingCancelAppt && (
            <div className="rounded-2xl bg-[#F5F5DC]/75 border border-[#A0522D]/15 p-4 space-y-1.5 text-sm">
              <p className="font-mono text-xs text-[#A0522D] font-semibold">
                {pendingCancelAppt.appointmentNo}
              </p>
              <p className="font-semibold text-[#191714]">
                {pendingCancelAppt.doctorId?.name || 'Doctor'}
              </p>
              <p className="text-[#6B6259] tabular-nums">
                {formatDateDDMMYYYY(pendingCancelAppt.date)} at{' '}
                {pendingCancelAppt.timeSlot} ({pendingCancelAppt.visitType})
              </p>
            </div>
          )}
        </GlassModal>
      </div>
    </MainLayout>
  );
}
