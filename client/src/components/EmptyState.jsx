import { Droplet } from 'lucide-react';

export default function EmptyState({
  title = 'No glucose readings recorded.',
  description,
  actionLabel,
  onAction,
}) {
  return (
    <div className="rounded-2xl border border-dashed border-[#4CC9A7] bg-white/80 p-8 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F0F6F6] text-[#17544D] border border-[#D5E8E4]">
        <Droplet className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-[#22322F]">{title}</h3>
      {description && (
        <p className="mt-1.5 text-sm text-[#22322F]/70 max-w-md mx-auto">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#17544D] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0E3B3E] transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
