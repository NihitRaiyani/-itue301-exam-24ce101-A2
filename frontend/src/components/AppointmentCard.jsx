import { Calendar, Clock, Stethoscope, UserCheck, Video, XCircle } from 'lucide-react';
import GlassCard from './GlassCard';
import StatusBadge from './StatusBadge';
import { formatDateDDMMYYYY } from '../utils/dateUtils';
import { formatRupees } from '../utils/feeUtils';

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
  cancelling = false,
}) {
  const normalizedVisitType = String(visitType || '').toLowerCase().trim();
  const isVideoVisit = normalizedVisitType === 'video';
  const normalizedStatus = String(status || '').toLowerCase().trim();
  const canCancel = normalizedStatus === 'booked' && typeof onCancel === 'function';
  const formattedDate = formatDateDDMMYYYY(date);

  return (
    <GlassCard interactive className="flex flex-col justify-between gap-4">
      <div className="space-y-4">
        {/* Top Row: Appointment No + Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-[#F5F5DC]/85 border border-[#A0522D]/15 text-xs font-mono font-medium text-[#191714] tracking-wide tabular-nums">
              {appointmentNo}
            </span>
            {isVideoVisit && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E35336]/12 border border-[#E35336]/25 text-[11px] font-semibold uppercase tracking-wider text-[#A0522D]">
                <Video className="h-3 w-3 text-[#E35336]" aria-hidden="true" />
                VIDEO
              </span>
            )}
          </div>

          <StatusBadge status={status} />
        </div>

        {/* Doctor Name */}
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F5DC]/90 border border-[#A0522D]/15 text-[#A0522D]">
            <Stethoscope className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-[#191714] truncate">
              {doctorName}
            </h3>
            <p className="text-xs text-[#6B6259] mt-0.5 inline-flex items-center gap-1.5">
              {isVideoVisit ? (
                <>
                  <Video className="h-3.5 w-3.5 text-[#E35336]" aria-hidden="true" />
                  <span>Video Consultation</span>
                </>
              ) : (
                <>
                  <UserCheck className="h-3.5 w-3.5 text-[#A0522D]" aria-hidden="true" />
                  <span>In-Person Visit</span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Date & Time Slot */}
        <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#FAF8F3]/85 border border-[#A0522D]/10 p-3">
          <div className="flex items-center gap-2 min-w-0">
            <Calendar className="h-4 w-4 text-[#A0522D] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-[#6B6259]">Date</p>
              <p className="text-sm font-medium text-[#191714] tabular-nums truncate">
                {formattedDate}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 min-w-0">
            <Clock className="h-4 w-4 text-[#E35336] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-[#6B6259]">Time Slot</p>
              <p className="text-sm font-medium text-[#191714] tabular-nums truncate">
                {timeSlot}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer: Payable Fee + Cancel Action */}
      <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#A0522D]/10">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-[#6B6259]">
            Consultation Fee
          </p>
          <p className="text-base font-semibold text-[#191714] tabular-nums">
            {formatRupees(fee)}
          </p>
        </div>

        {canCancel && (
          <button
            type="button"
            disabled={cancelling}
            onClick={() => onCancel(appointmentNo)}
            className="glass-button inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-700 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 min-h-[38px] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{cancelling ? 'Cancelling...' : 'Cancel'}</span>
          </button>
        )}
      </div>
    </GlassCard>
  );
}
