import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
import GlassButton from '../components/GlassButton';
import DoctorCard from '../components/DoctorCard';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ToastNotification from '../components/ToastNotification';
import { useAuth } from '../hooks/useAuth';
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
        <PageHeader
          eyebrow="Patient Scheduling"
          title="Book an Appointment"
          subtitle="Select your specialist, preferred date, clinic slot, and consultation mode."
          actions={
            <Link
              to="/my-appointments"
              className="glass-button glass-button-secondary inline-flex items-center justify-center px-4 py-2.5 text-sm font-medium min-h-[44px]"
            >
              View My Appointments
            </Link>
          }
        />

        {confirmedAppointment ? (
          <GlassCard variant="panel" padding="lg" className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/12 border border-emerald-600/25 text-emerald-700">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <span className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                  Booking Confirmed
                </span>
                <h2 className="text-xl font-semibold text-[#191714]">
                  Your appointment is scheduled
                </h2>
                <p className="text-sm text-[#6B6259]">
                  Reference{' '}
                  <span className="font-mono font-semibold text-[#191714]">
                    {confirmedAppointment.appointmentNo}
                  </span>{' '}
                  has been saved to your MediSlot history.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-[#F5F5DC]/65 border border-[#A0522D]/12 p-4">
              <div>
                <p className="text-xs text-[#6B6259]">Doctor</p>
                <p className="text-sm font-semibold text-[#191714] mt-0.5">
                  {confirmedAppointment.doctorId?.name || selectedDoctor?.name}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#6B6259]">Status</p>
                <div className="mt-1">
                  <StatusBadge status={confirmedAppointment.status} />
                </div>
              </div>
              <div>
                <p className="text-xs text-[#6B6259]">Date &amp; Time</p>
                <p className="text-sm font-medium text-[#191714] tabular-nums mt-0.5">
                  {formatDateDDMMYYYY(confirmedAppointment.date)} at{' '}
                  {confirmedAppointment.timeSlot}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#6B6259]">Visit Type &amp; Fee</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-sm font-semibold text-[#191714] tabular-nums">
                    {formatRupees(confirmedAppointment.fee)}
                  </span>
                  {confirmedAppointment.visitType === 'video' ? (
                    <span className="px-2 py-0.5 rounded-md bg-[#E35336]/12 border border-[#E35336]/25 text-[11px] font-semibold uppercase text-[#A0522D]">
                      VIDEO
                    </span>
                  ) : (
                    <span className="text-xs text-[#6B6259]">In-Person</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                to="/my-appointments"
                className="glass-button glass-button-primary flex-1 inline-flex items-center justify-center text-sm font-semibold py-3 px-4 min-h-[44px]"
              >
                Go to My Appointments
              </Link>
              <GlassButton variant="secondary" onClick={handleBookAnother} className="flex-1">
                Book Another Slot
              </GlassButton>
            </div>
          </GlassCard>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-6">
              {/* 1. Select Doctor */}
              <GlassCard className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-base font-semibold text-[#191714] flex items-center gap-2">
                    <Stethoscope className="h-4 w-4 text-[#E35336]" aria-hidden="true" />
                    <span>1. Select Your Doctor</span>
                  </h2>
                  {doctorsError && (
                    <button
                      type="button"
                      onClick={loadDoctors}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A0522D] hover:text-[#E35336] cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Retry</span>
                    </button>
                  )}
                </div>

                {loadingDoctors ? (
                  <LoadingSkeleton count={2} />
                ) : doctorsError ? (
                  <div
                    role="alert"
                    className="rounded-xl bg-rose-500/10 border border-rose-500/25 p-4 text-sm text-rose-700 flex items-start gap-2.5"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{doctorsError}</span>
                  </div>
                ) : doctors.length === 0 ? (
                  <p className="text-sm text-[#6B6259] py-4">
                    No doctors found in the database. Run the backend seed script to populate
                    doctors.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {doctors.map((doctor) => (
                      <DoctorCard
                        key={doctor._id}
                        doctor={doctor}
                        selected={doctor._id === selectedDoctorId}
                        onSelect={(doc) => {
                          setSelectedDoctorId(doc._id);
                          setTimeSlot('');
                        }}
                      />
                    ))}
                  </div>
                )}
              </GlassCard>

              {/* 2. Date, Visit Type & Time Slot */}
              <GlassCard className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <h2 className="text-base font-semibold text-[#191714] flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-[#E35336]" aria-hidden="true" />
                    <span>2. Select Date, Visit Type &amp; Time</span>
                  </h2>
                  {loadingSlots && (
                    <span className="text-xs font-medium text-[#A0522D]">
                      Checking slot availability...
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="appointment-date"
                      className="block text-sm font-medium text-[#191714]"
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
                      className="glass-input w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <span className="block text-sm font-medium text-[#191714]">
                      4. Choose Visit Type
                    </span>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setVisitType('in-person')}
                        className={`glass-button inline-flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium border min-h-[44px] cursor-pointer ${
                          visitType === 'in-person'
                            ? 'bg-white border-[#E35336] text-[#191714] font-semibold ring-2 ring-[#E35336]/15'
                            : 'bg-white/60 border-[#A0522D]/15 text-[#6B6259] hover:text-[#191714]'
                        }`}
                      >
                        <UserCheck className="h-4 w-4 text-[#A0522D]" aria-hidden="true" />
                        <span>In-Person</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setVisitType('video')}
                        className={`glass-button inline-flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium border min-h-[44px] cursor-pointer ${
                          visitType === 'video'
                            ? 'bg-white border-[#E35336] text-[#191714] font-semibold ring-2 ring-[#E35336]/15'
                            : 'bg-white/60 border-[#A0522D]/15 text-[#6B6259] hover:text-[#191714]'
                        }`}
                      >
                        <Video className="h-4 w-4 text-[#E35336]" aria-hidden="true" />
                        <span>Video</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-[#191714] flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-[#A0522D]" aria-hidden="true" />
                      <span>3. Choose Available Time</span>
                    </span>
                    {timeSlot && (
                      <span className="text-xs font-semibold text-[#E35336] tabular-nums">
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
                            className={`glass-button px-3 py-2.5 text-xs sm:text-sm font-medium border min-h-[44px] tabular-nums ${
                              isTaken
                                ? 'bg-stone-200/50 border-stone-300/60 text-stone-400 line-through cursor-not-allowed'
                                : isActive
                                  ? 'glass-button-primary font-semibold cursor-pointer'
                                  : 'bg-white/70 border-[#A0522D]/15 text-[#191714] hover:bg-white hover:border-[#A0522D]/35 cursor-pointer'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-[#6B6259]">
                      Select an available doctor above to view clinic slots.
                    </p>
                  )}
                </div>
              </GlassCard>
            </div>

            {/* 5 & 6. Review & Confirm Floating Dark Glass Panel */}
            <div className="lg:col-span-4">
              <GlassCard variant="dark" className="sticky top-24 space-y-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#F4A460]">
                    5. Review Details
                  </p>
                  <h2 className="text-lg font-semibold text-[#FAF8F3] mt-1">
                    Booking Summary
                  </h2>
                </div>

                <div className="space-y-3 text-sm border-y border-white/12 py-4">
                  <div className="flex justify-between gap-3">
                    <span className="text-stone-300">Doctor</span>
                    <span className="font-medium text-[#FAF8F3] text-right">
                      {selectedDoctor ? selectedDoctor.name : 'Not selected'}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-stone-300">Date</span>
                    <span className="font-medium text-[#FAF8F3] tabular-nums">
                      {date ? formatDateDDMMYYYY(date) : '—'}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-stone-300">Time Slot</span>
                    <span className="font-medium text-[#FAF8F3] tabular-nums">
                      {timeSlot || 'Select a slot'}
                    </span>
                  </div>

                  <div className="flex justify-between items-center gap-3">
                    <span className="text-stone-300">Visit Type</span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#FAF8F3]">
                      {visitType === 'video' ? (
                        <>
                          <span>Video</span>
                          <span className="px-1.5 py-0.5 rounded bg-[#E35336]/25 border border-[#F4A460]/40 text-[10px] font-semibold uppercase text-[#F4A460]">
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
                  <div className="flex justify-between text-xs text-stone-300 tabular-nums">
                    <span>Original Consultation Fee</span>
                    <span>
                      {selectedDoctor ? formatRupees(selectedDoctor.consultationFee) : '₹0'}
                    </span>
                  </div>

                  {visitType === 'video' && selectedDoctor && (
                    <div className="flex justify-between text-xs text-[#F4A460] tabular-nums">
                      <span>Video Discount (20% off)</span>
                      <span>-{formatRupees(videoSavings)}</span>
                    </div>
                  )}

                  <div className="flex justify-between items-baseline pt-2 border-t border-white/12">
                    <span className="text-sm font-medium text-[#FAF8F3]">
                      Final Payable Amount
                    </span>
                    <span className="text-2xl font-semibold text-[#FAF8F3] tabular-nums">
                      {formatRupees(payableFee)}
                    </span>
                  </div>
                </div>

                {submitError && (
                  <ToastNotification
                    message={submitError}
                    type="error"
                    onDismiss={() => setSubmitError('')}
                    duration={0}
                  />
                )}

                <GlassButton
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={submitting}
                  disabled={!selectedDoctor || !timeSlot}
                  className="w-full"
                >
                  {submitting ? 'Confirming Booking...' : '6. Confirm Appointment'}
                </GlassButton>
              </GlassCard>
            </div>
          </form>
        )}
      </div>
    </MainLayout>
  );
}
