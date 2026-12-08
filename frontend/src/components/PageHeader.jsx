export default function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
  className = '',
}) {
  return (
    <header
      className={`flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 ${className}`.trim()}
    >
      <div>
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A0522D]">
            {eyebrow}
          </p>
        )}
        <h1 className="text-2xl sm:text-[32px] font-medium tracking-tight text-[#29251F] mt-1 leading-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm text-[#686057] mt-1.5 max-w-2xl">{subtitle}</p>
        )}
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          {actions}
        </div>
      )}
    </header>
  );
}
