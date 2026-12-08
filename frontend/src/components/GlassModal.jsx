import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function GlassModal({
  open,
  onClose,
  title,
  description = '',
  children,
  footer,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="glass-modal-title"
    >
      <div
        className="fixed inset-0 bg-[#191714]/35 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="glass-modal relative z-10 w-full max-w-md p-6 space-y-5 animate-page-enter">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="glass-modal-title"
              className="text-lg font-semibold text-[#191714] tracking-tight"
            >
              {title}
            </h2>
            {description && (
              <p className="text-sm text-[#6B6259] mt-1">{description}</p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-[#6B6259] hover:text-[#191714] hover:bg-[#191714]/5 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {children && <div className="text-sm text-[#191714]">{children}</div>}

        {footer && (
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
