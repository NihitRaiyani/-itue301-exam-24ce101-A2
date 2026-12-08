import GlassPanel from './GlassPanel';

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className = '',
}) {
  return (
    <GlassPanel
      tier="secondary"
      padding="lg"
      className={`text-center space-y-4 py-12 ${className}`.trim()}
    >
      {Icon && (
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/80 border border-[#E8E1D6] text-[#A0522D]">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </div>
      )}
      <div className="space-y-1">
        <h2 className="text-lg font-semibold text-[#29251F]">{title}</h2>
        {description && (
          <p className="text-sm text-[#686057] max-w-md mx-auto">{description}</p>
        )}
      </div>
      {action && <div className="pt-1">{action}</div>}
    </GlassPanel>
  );
}
