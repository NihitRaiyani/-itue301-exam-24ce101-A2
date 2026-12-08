const PADDING_MAP = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

const VARIANT_MAP = {
  light: 'glass-card',
  panel: 'glass-panel',
  warm: 'glass-card-warm',
  dark: 'glass-card-dark',
  floating: 'glass-floating-panel',
};

export default function GlassCard({
  children,
  className = '',
  padding = 'md',
  variant = 'light',
  interactive = false,
  as: Component = 'div',
  ...props
}) {
  const paddingClass = PADDING_MAP[padding] ?? PADDING_MAP.md;
  const variantClass = VARIANT_MAP[variant] ?? VARIANT_MAP.light;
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
