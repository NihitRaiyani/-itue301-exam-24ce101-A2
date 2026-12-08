import GlassCard from './GlassCard';

export default function LoadingSkeleton({ count = 3, variant = 'card' }) {
  if (variant === 'row') {
    return (
      <div className="space-y-3" aria-busy="true" aria-label="Loading content">
        {Array.from({ length: count }).map((_, idx) => (
          <GlassCard key={idx} className="animate-pulse flex items-center justify-between gap-4">
            <div className="space-y-2.5 flex-1">
              <div className="flex gap-2">
                <div className="h-5 w-32 rounded-lg bg-[#A0522D]/10" />
                <div className="h-5 w-20 rounded-full bg-[#A0522D]/10" />
              </div>
              <div className="h-4 w-64 max-w-full rounded bg-[#A0522D]/10" />
            </div>
            <div className="h-9 w-36 rounded-xl bg-[#A0522D]/12 shrink-0" />
          </GlassCard>
        ))}
      </div>
    );
  }

  return (
    <div
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
      aria-busy="true"
      aria-label="Loading content"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <GlassCard key={idx} className="animate-pulse space-y-4">
          <div className="flex justify-between">
            <div className="h-6 w-28 rounded-lg bg-[#A0522D]/10" />
            <div className="h-6 w-20 rounded-full bg-[#A0522D]/10" />
          </div>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#A0522D]/12" />
            <div className="space-y-2 flex-1">
              <div className="h-4 w-36 rounded bg-[#A0522D]/12" />
              <div className="h-3 w-24 rounded bg-[#A0522D]/10" />
            </div>
          </div>
          <div className="h-14 rounded-xl bg-[#F5F5DC]/60" />
          <div className="flex justify-between items-center pt-2">
            <div className="h-5 w-16 rounded bg-[#A0522D]/12" />
            <div className="h-8 w-20 rounded-xl bg-[#A0522D]/10" />
          </div>
        </GlassCard>
      ))}
    </div>
  );
}
