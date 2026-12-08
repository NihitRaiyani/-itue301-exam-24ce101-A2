const STATUS_COLOR_MAP = {
  booked: {
    label: 'Booked',
    badgeClass: 'bg-blue-500/15 text-blue-700 border-blue-500/30',
    dotClass: 'bg-blue-600',
  },
  'checked-in': {
    label: 'Checked-in',
    badgeClass: 'bg-teal-500/15 text-teal-700 border-teal-500/30',
    dotClass: 'bg-teal-600',
  },
  'in-consultation': {
    label: 'In-consultation',
    badgeClass: 'bg-orange-500/15 text-orange-700 border-orange-500/30',
    dotClass: 'bg-orange-600',
  },
  completed: {
    label: 'Completed',
    badgeClass: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30',
    dotClass: 'bg-emerald-600',
  },
  cancelled: {
    label: 'Cancelled',
    badgeClass: 'bg-neutral-500/15 text-neutral-700 border-neutral-400/40',
    dotClass: 'bg-neutral-500',
  },
};

export default function StatusBadge({ status, className = '' }) {
  const normalized = String(status || 'booked').toLowerCase().trim();
  const config = STATUS_COLOR_MAP[normalized] || {
    label: status || 'Unknown',
    badgeClass: 'bg-neutral-500/15 text-neutral-700 border-neutral-400/40',
    dotClass: 'bg-neutral-500',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border tracking-wide ${config.badgeClass} ${className}`.trim()}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dotClass}`} aria-hidden="true" />
      <span>{config.label}</span>
    </span>
  );
}

export { STATUS_COLOR_MAP };
