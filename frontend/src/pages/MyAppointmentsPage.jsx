import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CalendarCheck, CalendarPlus, RefreshCw } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import GlassCard from '../components/GlassCard';
import AppointmentCard from '../components/AppointmentCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { cancelAppointment, fetchMyAppointments } from '../services/appointmentService';

const STATUS_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'booked', label: 'Booked' },
  { key: 'checked-in', label: 'Checked-in' },
  { key: 'in-consultation', label: 'In-consultation' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [cancellingNo, setCancellingNo] = useState('');
  const [actionError, setActionError] = useState('');

  const loadAppointments = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchMyAppointments();
      setAppointments(res?.appointments || []);
    } catch (err) {
      setError(err.message || 'Unable to load your appointments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((item) => item.appointmentNo === appointmentNo);
    if (!target) return;

    setActionError('');
    setCancellingNo(appointmentNo);
    try {
      const res = await cancelAppointment(target._id);
      const updated = res?.appointment;
      if (updated) {
        setAppointments((prev) =>
          prev.map((item) =>
            item._id === target._id ? { ...item, status: updated.status } : item
          )
        );
      }
    } catch (err) {
      setActionError(err.message || 'Could not cancel appointment.');
    } finally {
      setCancellingNo('');
    }
  };

  // Derived filtered list during render
  const filteredAppointments =
    statusFilter === 'all'
      ? appointments
      : appointments.filter(
          (item) => String(item.status).toLowerCase() === statusFilter
        );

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

        {/* Status Filter Pills */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter appointments">
          {STATUS_FILTERS.map((filter) => {
            const active = statusFilter === filter.key;
            return (
              <button
                key={filter.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(filter.key)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-all min-h-[38px] cursor-pointer ${
                  active
                    ? 'bg-white/15 border-white/25 text-[#F8FAFC]'
                    : 'bg-white/[0.04] border-white/10 text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/[0.08]'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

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
                <h2 className="text-base font-semibold">Unable to load appointments</h2>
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
                {statusFilter === 'all'
                  ? 'No appointments booked yet'
                  : `No ${statusFilter} appointments`}
              </h2>
              <p className="text-sm text-[#94A3B8] max-w-md mx-auto">
                {statusFilter === 'all'
                  ? 'Schedule your first in-person or video consultation with a clinic doctor.'
                  : 'Switch filters above or schedule a new appointment.'}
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
