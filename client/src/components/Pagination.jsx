import { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  itemLabel = 'readings',
}) {
  const safePage = Math.min(Math.max(1, currentPage), Math.max(1, totalPages));

  const pageNumbers = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages = [1];
    if (safePage > 3) pages.push('...');
    const start = Math.max(2, safePage - 1);
    const end = Math.min(totalPages - 1, safePage + 1);
    for (let p = start; p <= end; p++) pages.push(p);
    if (safePage < totalPages - 2) pages.push('...');
    pages.push(totalPages);
    return pages;
  }, [totalPages, safePage]);

  if (totalPages <= 1) return null;

  const startItem = (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, totalItems);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-[#D5E8E4] bg-white px-4 py-3 shadow-card">
      <p className="text-xs sm:text-sm text-[#22322F]/75">
        Showing{' '}
        <span className="font-semibold text-[#22322F]">{startItem}</span>–
        <span className="font-semibold text-[#22322F]">{endItem}</span> of{' '}
        <span className="font-semibold text-[#22322F]">{totalItems}</span>{' '}
        {itemLabel}
      </p>

      <div className="flex items-center gap-1.5 flex-wrap justify-center">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange(Math.max(1, safePage - 1))}
          className="inline-flex items-center gap-1 rounded-xl border border-[#D5E8E4] px-3 py-1.5 text-xs sm:text-sm font-medium text-[#22322F] hover:bg-[#F0F6F6] disabled:opacity-40 transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Previous</span>
        </button>

        {pageNumbers.map((item, idx) =>
          item === '...' ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-2 text-xs text-[#22322F]/60"
            >
              ...
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              className={`min-w-[34px] rounded-xl px-2.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors ${
                safePage === item
                  ? 'bg-[#17544D] text-white shadow-sm'
                  : 'border border-[#D5E8E4] text-[#22322F] hover:bg-[#F0F6F6]'
              }`}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
          className="inline-flex items-center gap-1 rounded-xl border border-[#D5E8E4] px-3 py-1.5 text-xs sm:text-sm font-medium text-[#22322F] hover:bg-[#F0F6F6] disabled:opacity-40 transition-colors"
        >
          <span>Next</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
