const SIZE_MAP = {
  sm: 'h-4 w-4 border-2',
  md: 'h-7 w-7 border-2',
  lg: 'h-10 w-10 border-[3px]',
};

export default function LoadingSpinner({
  size = 'md',
  label = '',
  fullScreen = false,
  className = '',
}) {
  const spinnerClasses = SIZE_MAP[size] ?? SIZE_MAP.md;

  const content = (
    <div
      className={`inline-flex flex-col items-center justify-center gap-3 ${className}`.trim()}
      role="status"
      aria-live="polite"
    >
      <span
        className={`${spinnerClasses} rounded-full border-[#A0522D]/20 border-t-[#E35336] animate-spin`}
        aria-hidden="true"
      />
      {label ? (
        <span className="text-sm font-medium text-[#6B6259]">{label}</span>
      ) : (
        <span className="sr-only">Loading</span>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#FAF8F3]">
        {content}
      </div>
    );
  }

  return content;
}
