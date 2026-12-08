import GlassCard from './GlassCard';

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className = '',
}) {
  return (
    <GlassCard
      padding="lg"
      className={`text-center space-y-4 py-12 ${className}`.trim()}
    >
      {Icon && (
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5F5DC] border border-[#A0522D]/15 text-[#A0522D]">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </div>
      )}
      <div className="space-y-1">
        <h2 className="text-lg font-semibold text-[#191714]">{title}</h2>
        {description && (
          <p className="text-sm text-[#6B6259] max-w-md mx-auto">{description}</p>
        )}
      </div>
      {action && <div className="pt-1">{action}</div>}
    </GlassCard>
  );
}
