import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const TONE_MAP = {
  success: {
    icon: CheckCircle2,
    border: 'border-emerald-600/25',
    iconColor: 'text-emerald-700',
  },
  error: {
    icon: AlertCircle,
    border: 'border-rose-600/25',
    iconColor: 'text-rose-700',
  },
  info: {
    icon: Info,
    border: 'border-[#A0522D]/25',
    iconColor: 'text-[#A0522D]',
  },
};

export default function ToastNotification({
  message,
  type = 'success',
  onDismiss,
  duration = 4500,
}) {
  useEffect(() => {
    if (!message || !onDismiss || !duration) return undefined;
    const timer = setTimeout(onDismiss, duration);
    return () => clearTimeout(timer);
  }, [message, onDismiss, duration]);

  if (!message) return null;

  const config = TONE_MAP[type] || TONE_MAP.info;
  const Icon = config.icon;

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`glass-floating-panel px-4 py-3 flex items-center justify-between gap-3 border ${config.border} animate-page-enter`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <Icon className={`h-4 w-4 shrink-0 ${config.iconColor}`} aria-hidden="true" />
        <p className="text-sm font-medium text-[#191714] truncate">{message}</p>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="p-1 rounded-lg text-[#6B6259] hover:text-[#191714] hover:bg-[#191714]/5 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
