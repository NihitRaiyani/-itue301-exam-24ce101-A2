const PADDING_MAP = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export default function GlassCard({
  children,
  className = '',
  padding = 'md',
  interactive = false,
  as: Component = 'div',
  ...props
}) {
  const paddingClass = PADDING_MAP[padding] ?? PADDING_MAP.md;

  return (
    <Component
      className={`glass-panel ${interactive ? 'glass-panel-interactive' : ''} ${paddingClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </Component>
  );
}
