const PADDING_MAP = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

const TIER_MAP = {
  primary: 'glass-panel',
  secondary: 'glass-panel-secondary',
  elevated: 'glass-panel-elevated',
};

export default function GlassPanel({
  children,
  tier = 'primary',
  padding = 'md',
  className = '',
  as: Component = 'div',
  ...props
}) {
  const tierClass = TIER_MAP[tier] ?? TIER_MAP.primary;
  const paddingClass = PADDING_MAP[padding] ?? PADDING_MAP.md;

  return (
    <Component className={`${tierClass} ${paddingClass} ${className}`.trim()} {...props}>
      {children}
    </Component>
  );
}
