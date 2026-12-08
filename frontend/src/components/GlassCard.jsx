const PADDING_MAP = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

const VARIANT_MAP = {
  primary: 'glass-card',
  secondary: 'glass-panel-secondary',
  elevated: 'glass-panel-elevated',
  soft: 'bg-[#F5F5DC]/60 backdrop-blur-xl border border-white/80 rounded-[18px] shadow-[0_8px_28px_rgba(41,37,31,0.045)]',
};

export default function GlassCard({
  children,
  className = '',
  padding = 'md',
  variant = 'primary',
  interactive = false,
  as: Component = 'div',
  ...props
}) {
  const paddingClass = PADDING_MAP[padding] ?? PADDING_MAP.md;
  const variantClass = VARIANT_MAP[variant] ?? VARIANT_MAP.primary;
  const interactiveClass = interactive ? 'glass-card-interactive' : '';

  return (
    <Component
      className={`${variantClass} ${interactiveClass} ${paddingClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </Component>
  );
}
