const STATUS_COLOR_MAP = {
  booked: {
    label: 'Booked',
    badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-400/30',
    dotClass: 'bg-blue-400',
  },
  'checked-in': {
    label: 'Checked-in',
    badgeClass: 'bg-teal-500/15 text-teal-300 border-teal-400/30',
    dotClass: 'bg-teal-400',
  },
  'in-consultation': {
    label: 'In-consultation',
    badgeClass: 'bg-orange-500/15 text-orange-300 border-orange-400/30',
    dotClass: 'bg-orange-400',
  },
  completed: {
    label: 'Completed',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
    dotClass: 'bg-emerald-400',
  },
  cancelled: {
    label: 'Cancelled',
    badgeClass: 'bg-slate-500/15 text-slate-300 border-slate-400/30',
    dotClass: 'bg-slate-400',
  },
};

export default function StatusBadge({ status, className = '' }) {
  const normalized = String(status || 'booked').toLowerCase().trim();
  const config = STATUS_COLOR_MAP[normalized] || {
    label: status || 'Unknown',
    badgeClass: 'bg-slate-500/15 text-slate-300 border-slate-400/30',
    dotClass: 'bg-slate-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border tracking-wide ${config.badgeClass} ${className}`.trim()}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dotClass}`} aria-hidden="true" />
      <span>{config.label}</span>
    </span>
  );
}

export { STATUS_COLOR_MAP };
