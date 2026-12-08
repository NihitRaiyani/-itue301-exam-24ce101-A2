import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Clock,
  RefreshCw,
  Stethoscope,
  User,
  Video,
} from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import GlassCard from '../components/GlassCard';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../hooks/useAuth';
import {
  fetchDoctorAppointments,
  updateAppointmentStatus,
} from '../services/appointmentService';
import { formatDateDDMMYYYY } from '../utils/dateUtils';
import { formatRupees } from '../utils/feeUtils';

const MANAGEABLE_STATUSES = [
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

export default function DoctorPanel() {
  const { user } = useAuth();

  const [doctorProfile, setDoctorProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [updatingNo, setUpdatingNo] = useState('');
  const [updateError, setUpdateError] = useState('');

  const loadDoctorQueue = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchDoctorAppointments();
      setDoctorProfile(res?.doctor || null);
      setAppointments(res?.appointments || []);
    } catch (err) {
      setError(err.message || 'Unable to load doctor schedule.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctorQueue();
  }, []);

  const handleStatusChange = async (appointmentNo, nextStatus) => {
    setUpdateError('');
    setUpdatingNo(appointmentNo);
    try {
      const res = await updateAppointmentStatus(appointmentNo, nextStatus);
      const updated = res?.appointment;
      if (updated) {
        setAppointments((prev) =>
          prev.map((item) =>
            item.appointmentNo === appointmentNo
              ? { ...item, status: updated.status }
              : item
          )
        );
      }
    } catch (err) {
      setUpdateError(err.message || 'Status update failed.');
    } finally {
      setUpdatingNo('');
    }
  };

  const visibleAppointments =
    statusFilter === 'all'
      ? appointments
      : appointments.filter((item) => item.status === statusFilter);

  return (
    <MainLayout>
      <div className="space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#22D3EE]">
              Doctor Workspace
            </p>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F8FAFC] mt-1">
              {doctorProfile?.name || user?.name || 'Doctor Panel'}
            </h1>
            <p className="text-sm text-[#94A3B8] mt-1">
              {doctorProfile
                ? `${doctorProfile.specialty} · ${doctorProfile.department}`
                : 'Manage patient queue and update appointment statuses.'}
            </p>
          </div>

          <button
            type="button"
            onClick={loadDoctorQueue}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-white/[0.07] hover:bg-white/[0.12] border border-white/15 text-[#F8FAFC] transition-colors min-h-[42px] self-start sm:self-auto cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Refresh Queue</span>
          </button>
        </header>

        {/* Appointment Management Placeholder & Status Filter Bar */}
        <GlassCard className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 border border-indigo-400/25 text-[#818CF8]">
              <Stethoscope className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#F8FAFC]">
                Appointment Status Management
              </h2>
              <p className="text-xs text-[#94A3B8] mt-0.5">
                Transition patient visits from Booked through Checked-in, In-consultation, and
                Completed. Extended queue controls arrive in Phase 2.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['all', ...MANAGEABLE_STATUSES].map((key) => {
              const active = statusFilter === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setStatusFilter(key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize border transition-colors min-h-[36px] cursor-pointer ${
                    active
                      ? 'bg-white/15 border-white/25 text-[#F8FAFC]'
                      : 'bg-white/[0.04] border-white/10 text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {key}
                </button>
              );
            })}
          </div>
        </GlassCard>

        {updateError && (
          <div
            role="alert"
            className="rounded-xl bg-rose-500/15 border border-rose-400/35 px-4 py-3 text-sm text-rose-200 flex items-center gap-2"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{updateError}</span>
          </div>
        )}

        {loading ? (
          <GlassCard className="py-14 flex justify-center">
            <LoadingSpinner label="Loading doctor appointments..." />
          </GlassCard>
        ) : error ? (
          <GlassCard className="space-y-3">
            <div className="flex items-start gap-3 text-rose-200">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="text-base font-semibold">Unable to fetch appointments</h2>
                <p className="text-sm text-rose-200/80 mt-1">{error}</p>
              </div>
            </div>
          </GlassCard>
        ) : visibleAppointments.length === 0 ? (
          <GlassCard padding="lg" className="text-center py-12 space-y-2">
            <p className="text-base font-semibold text-[#F8FAFC]">
              No appointments found for this filter
            </p>
            <p className="text-sm text-[#94A3B8]">
              Patient bookings assigned to your profile will appear here automatically.
            </p>
          </GlassCard>
        ) : (
          <div className="space-y-3">
            {visibleAppointments.map((appt) => {
              const isLocked = appt.status === 'completed' || appt.status === 'cancelled';
              const isUpdating = updatingNo === appt.appointmentNo;

              return (
                <GlassCard
                  key={appt.appointmentNo}
                  className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/10 text-xs font-mono text-[#E2E8F0]">
                        {appt.appointmentNo}
                      </span>
                      <StatusBadge status={appt.status} />
                      {appt.visitType === 'video' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-400/35 text-[11px] font-semibold uppercase text-[#22D3EE]">
                          <Video className="h-3 w-3" aria-hidden="true" />
                          VIDEO
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-[#E2E8F0]">
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <User className="h-4 w-4 text-[#818CF8]" aria-hidden="true" />
                        <span>{appt.patient?.name || 'Patient'}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[#94A3B8]">
                        <Calendar className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
                        <span>{formatDateDDMMYYYY(appt.date)}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[#94A3B8]">
                        <Clock className="h-4 w-4 text-[#818CF8]" aria-hidden="true" />
                        <span>{appt.timeSlot}</span>
                      </span>
                      <span className="font-semibold text-[#F8FAFC]">
                        {formatRupees(appt.fee)}
                      </span>
                    </div>
                  </div>

                  {/* Status Update Interface */}
                  <div className="flex items-center gap-3 shrink-0">
                    <label
                      htmlFor={`status-${appt.appointmentNo}`}
                      className="text-xs font-medium text-[#94A3B8]"
                    >
                      Update Status
                    </label>
                    <select
                      id={`status-${appt.appointmentNo}`}
                      value={appt.status}
                      disabled={isLocked || isUpdating}
                      onChange={(e) =>
                        handleStatusChange(appt.appointmentNo, e.target.value)
                      }
                      className="glass-input rounded-xl px-3 py-2 text-xs sm:text-sm min-h-[40px] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {MANAGEABLE_STATUSES.map((statusOpt) => (
                        <option
                          key={statusOpt}
                          value={statusOpt}
                          className="bg-[#101827] text-[#F8FAFC]"
                        >
                          {statusOpt}
                        </option>
                      ))}
                    </select>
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
