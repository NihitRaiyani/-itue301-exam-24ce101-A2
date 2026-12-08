import { CheckCircle2, Stethoscope } from 'lucide-react';
import { formatRupees } from '../utils/feeUtils';

export default function DoctorCard({ doctor, selected = false, onSelect }) {
  const unavailable = doctor?.isAvailable === false;

  return (
    <button
      type="button"
      disabled={unavailable}
      onClick={() => onSelect?.(doctor)}
      className={`text-left rounded-2xl p-4 sm:p-5 border transition-all duration-200 ${
        unavailable
          ? 'bg-[#F5F5DC]/35 border-[#A0522D]/10 opacity-55 cursor-not-allowed'
          : selected
            ? 'bg-white/90 border-[#E35336] shadow-glass-light ring-2 ring-[#E35336]/15 cursor-pointer'
            : 'bg-white/65 border-[#A0522D]/12 hover:bg-white/88 hover:border-[#A0522D]/30 hover:-translate-y-0.5 cursor-pointer'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
              selected
                ? 'bg-[#E35336]/12 border-[#E35336]/30 text-[#E35336]'
                : 'bg-[#F5F5DC]/80 border-[#A0522D]/15 text-[#A0522D]'
            }`}
          >
            <Stethoscope className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#191714] truncate">{doctor.name}</p>
            <p className="text-xs font-medium text-[#A0522D] mt-0.5 truncate">
              {doctor.specialization}
            </p>
          </div>
        </div>

        <span className="text-sm font-semibold text-[#191714] tabular-nums shrink-0">
          {formatRupees(doctor.consultationFee)}
        </span>
      </div>

      <div className="mt-3.5 pt-3 border-t border-[#A0522D]/10 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B6259]">
          <span
            className={`h-2 w-2 rounded-full ${
              unavailable ? 'bg-stone-400' : 'bg-emerald-600'
            }`}
            aria-hidden="true"
          />
          <span>{unavailable ? 'Unavailable' : 'Available'}</span>
        </span>

        {selected && !unavailable && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#E35336]">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Selected</span>
          </span>
        )}
      </div>
    </button>
  );
}
