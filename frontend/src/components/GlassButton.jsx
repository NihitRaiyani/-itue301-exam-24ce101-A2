import LoadingSpinner from './LoadingSpinner';

const VARIANT_MAP = {
  primary: 'glass-button glass-button-primary font-semibold',
  secondary: 'glass-button glass-button-secondary font-medium',
  dark: 'glass-button glass-button-dark font-semibold',
  danger:
    'glass-button bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 border border-rose-500/25 font-semibold',
  ghost:
    'glass-button bg-transparent hover:bg-[#29251F]/5 text-[#686057] hover:text-[#29251F] border border-transparent font-medium',
};

const SIZE_MAP = {
  sm: 'px-3.5 py-2 text-xs min-h-[36px]',
  md: 'px-4 py-2.5 text-sm min-h-[42px]',
  lg: 'px-5 py-3 text-sm min-h-[46px]',
};

export default function GlassButton({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  ...props
}) {
  const variantClass = VARIANT_MAP[variant] ?? VARIANT_MAP.primary;
  const sizeClass = SIZE_MAP[size] ?? SIZE_MAP.md;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 ${variantClass} ${sizeClass} disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${className}`.trim()}
      {...props}
    >
      {loading && <LoadingSpinner size="sm" />}
      {children}
    </button>
  );
}
