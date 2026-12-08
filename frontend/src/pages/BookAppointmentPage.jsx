import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  RefreshCw,
  Stethoscope,
  UserCheck,
  Video,
} from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import GlassCard from '../components/GlassCard';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import { fetchDoctors } from '../services/doctorService';
import { bookAppointment, fetchBookedSlots } from '../services/appointmentService';
import { formatDateDDMMYYYY, getTodayDateInputValue } from '../utils/dateUtils';
import { calculatePayableFee, formatRupees } from '../utils/feeUtils';

const ALLOWED_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

export default function BookAppointmentPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const todayStr = getTodayDateInputValue();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorsError, setDoctorsError] = useState('');

  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [date, setDate] = useState(todayStr);
  const [timeSlot, setTimeSlot] = useState('');
  const [visitType, setVisitType] = useState('in-person');

  const [bookedSlots, setBookedSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmedAppointment, setConfirmedAppointment] = useState(null);

  const loadDoctors = async () => {
    setLoadingDoctors(true);
    setDoctorsError('');
    try {
      const data = await fetchDoctors();
      const list = data?.doctors || [];
      setDoctors(list);
      const firstAvailable = list.find((d) => d.isAvailable !== false) || list[0];
      if (firstAvailable && !selectedDoctorId) {
        setSelectedDoctorId(firstAvailable._id);
      }
    } catch (err) {
      setDoctorsError(err.message || 'Could not load clinic doctors.');
    } finally {
      setLoadingDoctors(false);
    }
  };

  useEffect(() => {
    loadDoctors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let active = true;
    if (!selectedDoctorId || !date) {
      setBookedSlots([]);
      return undefined;
    }

    const loadSlots = async () => {
      setLoadingSlots(true);
      try {
        const res = await fetchBookedSlots(selectedDoctorId, date);
        if (active) {
          const taken = res?.bookedSlots || [];
          setBookedSlots(taken);
          if (taken.includes(timeSlot)) {
            setTimeSlot('');
          }
        }
      } catch {
        if (active) setBookedSlots([]);
      } finally {
        if (active) setLoadingSlots(false);
      }
    };

    loadSlots();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDoctorId, date]);

  // Derived values computed during render — never stored in separate state
  const selectedDoctor = doctors.find((doc) => doc._id === selectedDoctorId) || null;
  const payableFee = selectedDoctor
    ? calculatePayableFee(selectedDoctor.consultationFee, visitType)
    : 0;
  const videoSavings =
    selectedDoctor && visitType === 'video'
      ? Math.max(0, selectedDoctor.consultationFee - payableFee)
      : 0;

  const handleBookAnother = () => {
    setConfirmedAppointment(null);
    setTimeSlot('');
    setSubmitError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!selectedDoctor) {
      setSubmitError('Please select a doctor.');
      return;
    }
    if (selectedDoctor.isAvailable === false) {
      setSubmitError('Selected doctor is currently unavailable.');
      return;
    }
    if (!date) {
      setSubmitError('Please choose an appointment date.');
      return;
    }
    if (!timeSlot) {
      setSubmitError('Please select an available time slot.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await bookAppointment({
        doctorId: selectedDoctor._id,
        date,
        timeSlot,
        visitType,
      });
      setConfirmedAppointment(res.appointment);
      setBookedSlots((prev) => [...prev, timeSlot]);
      setTimeSlot('');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setSubmitError(err.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#22D3EE]">
              Patient Scheduling
            </p>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F8FAFC] mt-1">
              Book an Appointment
            </h1>
            <p className="text-sm text-[#94A3B8] mt-1">
              Choose your specialist, date, time slot, and preferred consultation mode.
            </p>
          </div>
          <Link
            to="/my-appointments"
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-medium bg-white/[0.07] hover:bg-white/[0.12] border border-white/15 text-[#F8FAFC] transition-colors min-h-[42px] self-start sm:self-auto"
          >
            View My Appointments
          </Link>
        </header>

        {confirmedAppointment ? (
          <GlassCard padding="lg" className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <span className="text-xs font-semibold uppercase tracking-widest text-emerald-300">
                  Booking Confirmed
                </span>
                <h2 className="text-xl font-semibold text-[#F8FAFC]">
                  Your appointment is scheduled
                </h2>
                <p className="text-sm text-[#94A3B8]">
                  Appointment reference{' '}
                  <span className="font-mono text-[#F8FAFC]">
                    {confirmedAppointment.appointmentNo}
                  </span>{' '}
                  has been saved.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-white/[0.04] border border-white/10 p-4">
              <div>
                <p className="text-xs text-[#94A3B8]">Doctor</p>
                <p className="text-sm font-semibold text-[#F8FAFC] mt-0.5">
                  {confirmedAppointment.doctorId?.name || selectedDoctor?.name}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#94A3B8]">Status</p>
                <div className="mt-1">
                  <StatusBadge status={confirmedAppointment.status} />
                </div>
              </div>
              <div>
                <p className="text-xs text-[#94A3B8]">Date & Time</p>
                <p className="text-sm font-medium text-[#F8FAFC] mt-0.5">
                  {formatDateDDMMYYYY(confirmedAppointment.date)} at{' '}
                  {confirmedAppointment.timeSlot}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#94A3B8]">Visit Type & Fee</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-sm font-semibold text-[#F8FAFC]">
                    {formatRupees(confirmedAppointment.fee)}
                  </span>
                  {confirmedAppointment.visitType === 'video' ? (
                    <span className="px-2 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-400/35 text-[11px] font-semibold uppercase text-[#22D3EE]">
                      VIDEO
                    </span>
                  ) : (
                    <span className="text-xs text-[#94A3B8]">In-Person</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                to="/my-appointments"
                className="flex-1 inline-flex items-center justify-center rounded-xl bg-[#6366F1] hover:bg-[#5558E8] text-white font-semibold text-sm py-3 px-4 min-h-[44px] transition-colors"
              >
                Go to My Appointments
              </Link>
              <button
                type="button"
                onClick={handleBookAnother}
                className="flex-1 inline-flex items-center justify-center rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/15 text-[#F8FAFC] font-medium text-sm py-3 px-4 min-h-[44px] transition-colors cursor-pointer"
              >
                Book Another Slot
              </button>
            </div>
          </GlassCard>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Doctor & Slot Controls */}
            <div className="lg:col-span-8 space-y-6">
              {/* Step 1: Select Doctor */}
              <GlassCard className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-base font-semibold text-[#F8FAFC] flex items-center gap-2">
                    <Stethoscope className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
                    <span>1. Select Doctor</span>
                  </h2>
                  {doctorsError && (
                    <button
                      type="button"
                      onClick={loadDoctors}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#22D3EE] hover:underline cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Retry</span>
                    </button>
                  )}
                </div>

                {loadingDoctors ? (
                  <div className="py-10 flex justify-center">
                    <LoadingSpinner label="Loading clinic specialists..." />
                  </div>
                ) : doctorsError ? (
                  <div
                    role="alert"
                    className="rounded-xl bg-rose-500/15 border border-rose-400/35 p-4 text-sm text-rose-200 flex items-start gap-2.5"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{doctorsError}</span>
                  </div>
                ) : doctors.length === 0 ? (
                  <p className="text-sm text-[#94A3B8] py-4">
                    No doctors found in the database. Run the backend seed script to populate
                    doctors.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {doctors.map((doctor) => {
                      const isSelected = doctor._id === selectedDoctorId;
                      const unavailable = doctor.isAvailable === false;
                      return (
                        <button
                          key={doctor._id}
                          type="button"
                          disabled={unavailable}
                          onClick={() => {
                            setSelectedDoctorId(doctor._id);
                            setTimeSlot('');
                          }}
                          className={`text-left rounded-2xl p-4 border transition-all ${
                            unavailable
                              ? 'bg-white/[0.02] border-white/5 opacity-55 cursor-not-allowed'
                              : isSelected
                                ? 'bg-indigo-500/20 border-[#6366F1] shadow-md shadow-indigo-500/10 cursor-pointer'
                                : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.08] hover:border-white/20 cursor-pointer'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-semibold text-[#F8FAFC]">
                                {doctor.name}
                              </p>
                              <p className="text-xs text-[#22D3EE] mt-0.5">
                                {doctor.specialization}
                              </p>
                            </div>
                            <span className="text-sm font-semibold text-[#F8FAFC]">
                              {formatRupees(doctor.consultationFee)}
                            </span>
                          </div>
                          <p className="text-xs text-[#94A3B8] mt-2">
                            {unavailable ? 'Currently unavailable' : 'Available for booking'}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </GlassCard>

              {/* Step 2: Date & Time Slot */}
              <GlassCard className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <h2 className="text-base font-semibold text-[#F8FAFC] flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
                    <span>2. Choose Date & Time Slot</span>
                  </h2>
                  {loadingSlots && (
                    <span className="text-xs text-[#94A3B8]">Checking slot availability...</span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="appointment-date"
                      className="block text-sm font-medium text-[#E2E8F0]"
                    >
                      Appointment Date
                    </label>
                    <input
                      id="appointment-date"
                      type="date"
                      min={todayStr}
                      value={date}
                      onChange={(e) => {
                        setDate(e.target.value);
                        setTimeSlot('');
                      }}
                      required
                      className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm min-h-[44px]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <span className="block text-sm font-medium text-[#E2E8F0]">
                      Visit Type
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setVisitType('in-person')}
                        className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium border min-h-[44px] transition-all cursor-pointer ${
                          visitType === 'in-person'
                            ? 'bg-indigo-500/20 border-[#6366F1] text-[#F8FAFC]'
                            : 'bg-white/[0.04] border-white/10 text-[#94A3B8] hover:text-[#F8FAFC]'
                        }`}
                      >
                        <UserCheck className="h-4 w-4" aria-hidden="true" />
                        <span>In-Person</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setVisitType('video')}
                        className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium border min-h-[44px] transition-all cursor-pointer ${
                          visitType === 'video'
                            ? 'bg-cyan-500/20 border-[#22D3EE] text-[#F8FAFC]'
                            : 'bg-white/[0.04] border-white/10 text-[#94A3B8] hover:text-[#F8FAFC]'
                        }`}
                      >
                        <Video className="h-4 w-4" aria-hidden="true" />
                        <span>Video</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-[#E2E8F0] flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-[#818CF8]" aria-hidden="true" />
                      <span>Available Time Slots</span>
                    </span>
                    {timeSlot && (
                      <span className="text-xs font-medium text-[#22D3EE]">
                        Selected: {timeSlot}
                      </span>
                    )}
                  </div>

                  {selectedDoctor ? (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {ALLOWED_TIME_SLOTS.map((slot) => {
                        const isTaken = bookedSlots.includes(slot);
                        const isActive = timeSlot === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={isTaken}
                            onClick={() => setTimeSlot(slot)}
                            className={`rounded-xl px-3 py-2.5 text-xs sm:text-sm font-medium border min-h-[44px] transition-all ${
                              isTaken
                                ? 'bg-white/[0.02] border-white/5 text-[#64748B] line-through cursor-not-allowed'
                                : isActive
                                  ? 'bg-[#6366F1] border-[#818CF8] text-white shadow-md shadow-indigo-500/25 cursor-pointer'
                                  : 'bg-white/[0.05] border-white/10 text-[#E2E8F0] hover:bg-white/[0.1] hover:border-white/25 cursor-pointer'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-[#94A3B8]">Select an available doctor to view slots.</p>
                  )}
                </div>
              </GlassCard>
            </div>

            {/* Right Column: Live Summary & Fee Calculation */}
            <div className="lg:col-span-4">
              <GlassCard className="sticky top-24 space-y-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#22D3EE]">
                    Live Summary
                  </p>
                  <h2 className="text-lg font-semibold text-[#F8FAFC] mt-1">
                    Booking Overview
                  </h2>
                </div>

                <div className="space-y-3 text-sm border-y border-white/10 py-4">
                  <div className="flex justify-between gap-3">
                    <span className="text-[#94A3B8]">Doctor</span>
                    <span className="font-medium text-[#F8FAFC] text-right">
                      {selectedDoctor ? selectedDoctor.name : 'Not selected'}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-[#94A3B8]">Date</span>
                    <span className="font-medium text-[#F8FAFC]">
                      {date ? formatDateDDMMYYYY(date) : '—'}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-[#94A3B8]">Time Slot</span>
                    <span className="font-medium text-[#F8FAFC]">
                      {timeSlot || 'Select a slot'}
                    </span>
                  </div>

                  <div className="flex justify-between items-center gap-3">
                    <span className="text-[#94A3B8]">Visit Type</span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#F8FAFC]">
                      {visitType === 'video' ? (
                        <>
                          <span>Video</span>
                          <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/35 text-[10px] font-semibold uppercase text-[#22D3EE]">
                            VIDEO
                          </span>
                        </>
                      ) : (
                        'In-Person'
                      )}
                    </span>
                  </div>
                </div>

                {/* Live Fee Breakdown (derived directly during render) */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-[#94A3B8]">
                    <span>Standard Consultation Fee</span>
                    <span>
                      {selectedDoctor ? formatRupees(selectedDoctor.consultationFee) : '₹0'}
                    </span>
                  </div>

                  {visitType === 'video' && selectedDoctor && (
                    <div className="flex justify-between text-xs text-[#22D3EE]">
                      <span>Video Consultation (20% off)</span>
                      <span>-{formatRupees(videoSavings)}</span>
                    </div>
                  )}

                  <div className="flex justify-between items-baseline pt-2 border-t border-white/10">
                    <span className="text-sm font-medium text-[#E2E8F0]">Payable Fee</span>
                    <span className="text-2xl font-semibold text-[#F8FAFC]">
                      {formatRupees(payableFee)}
                    </span>
                  </div>
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="rounded-xl bg-rose-500/15 border border-rose-400/35 px-3.5 py-2.5 text-xs text-rose-200"
                  >
                    {submitError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || !selectedDoctor || !timeSlot}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#6366F1] hover:bg-[#5558E8] text-white font-semibold text-sm py-3 px-4 min-h-[46px] shadow-lg shadow-indigo-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <LoadingSpinner size="sm" />
                      <span>Confirming Booking...</span>
                    </>
                  ) : (
                    <span>Confirm Appointment</span>
                  )}
                </button>
              </GlassCard>
            </div>
          </form>
        )}
      </div>
    </MainLayout>
  );
}
