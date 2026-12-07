const VARIANT_STYLES = {
  primary: {
    card: 'border-[#4CC9A7] bg-gradient-to-br from-white via-white to-[#F0F6F6]',
    iconWrap: 'bg-[#17544D] text-white shadow-sm',
  },
  accent: {
    card: 'border-[#D5E8E4] bg-white',
    iconWrap: 'bg-[#FDECE9] text-[#9C3524] border border-[#E56B55]',
  },
  secondary: {
    card: 'border-[#D5E8E4] bg-white',
    iconWrap: 'bg-[#E4F5F0] text-[#17544D] border border-[#4CC9A7]',
  },
  neutral: {
    card: 'border-[#D5E8E4] bg-white',
    iconWrap: 'bg-[#F0F6F6] text-[#22322F] border border-[#D5E8E4]',
  },
};

export default function SummaryCard({
  title,
  value,
  unit,
  subtitle,
  icon: Icon,
  highlight = false,
  variant,
  progress = null,
}) {
  const resolvedVariant = variant || (highlight ? 'primary' : 'neutral');
  const styles = VARIANT_STYLES[resolvedVariant] || VARIANT_STYLES.neutral;

  return (
    <div
      className={`h-full flex flex-col justify-between rounded-2xl p-5 shadow-card border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${styles.card}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-[#17544D] leading-snug">
            {title}
          </p>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-bold text-[#22322F] tracking-tight">
              {value !== null && value !== undefined ? value : '—'}
            </span>
            {value !== null && value !== undefined && unit && (
              <span className="text-sm font-medium text-[#22322F]/70">
                {unit}
              </span>
            )}
          </div>
        </div>

        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${styles.iconWrap}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-[#F0F6F6]">
        {progress && (
          <div
            className="mb-2 grid grid-cols-4 gap-1.5"
            aria-label={`${progress.current} of ${progress.total} slots logged`}
          >
            {Array.from({ length: progress.total }).map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-colors ${
                  idx < progress.current ? 'bg-[#17544D]' : 'bg-[#D5E8E4]'
                }`}
              />
            ))}
          </div>
        )}
        {subtitle && (
          <p className="text-xs font-medium text-[#22322F]/65">{subtitle}</p>
        )}
      </div>
    </div>
  );
}
