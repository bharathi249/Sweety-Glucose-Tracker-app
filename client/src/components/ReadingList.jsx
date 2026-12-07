import { Coffee, Moon, Pencil, Sun, Sunrise, Trash2 } from 'lucide-react';
import { formatDisplayDate, getGlucoseIndicator } from '../utils/dateUtils';

const SLOT_ICONS = {
  'Morning (fasting)': Sunrise,
  'After breakfast': Coffee,
  'After lunch': Sun,
  'After dinner': Moon,
};

function SlotBadge({ slot }) {
  const SlotIcon = SLOT_ICONS[slot] || Sun;
  return (
    <span className="inline-flex items-center gap-2 font-medium text-[#22322F]/90">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F0F6F6] text-[#17544D] border border-[#D5E8E4]">
        <SlotIcon className="h-3.5 w-3.5" />
      </span>
      <span>{slot}</span>
    </span>
  );
}

export default function ReadingList({
  readings = [],
  onEdit,
  onDelete,
  showActions = true,
}) {
  if (!readings.length) return null;

  return (
    <>
      {/* Desktop / Tablet Table */}
      <div className="hidden md:block overflow-x-auto rounded-2xl border border-[#D5E8E4] bg-white shadow-card">
        <table className="w-full table-fixed text-left border-collapse">
          <colgroup>
            <col className={showActions ? 'w-[18%]' : 'w-[22%]'} />
            <col className={showActions ? 'w-[28%]' : 'w-[34%]'} />
            <col className={showActions ? 'w-[20%]' : 'w-[24%]'} />
            <col className={showActions ? 'w-[14%]' : 'w-[20%]'} />
            {showActions && <col className="w-[20%]" />}
          </colgroup>
          <thead>
            <tr className="border-b border-[#D5E8E4] bg-[#F0F6F6]/80 text-xs font-semibold uppercase tracking-wider text-[#17544D]">
              <th className="py-3.5 px-5 text-left">Date</th>
              <th className="py-3.5 px-5 text-left">Time Slot</th>
              <th className="py-3.5 px-5 text-left">Glucose Value</th>
              <th className="py-3.5 px-5 text-left">Status</th>
              {showActions && <th className="py-3.5 px-5 text-center">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0F6F6] text-sm">
            {readings.map((reading) => {
              const indicator = getGlucoseIndicator(reading.value);
              return (
                <tr
                  key={reading.id}
                  className="hover:bg-[#F0F6F6]/60 transition-colors"
                >
                  <td className="py-3.5 px-5 font-medium text-[#22322F] whitespace-nowrap">
                    {formatDisplayDate(reading.date)}
                  </td>
                  <td className="py-3.5 px-5">
                    <SlotBadge slot={reading.slot} />
                  </td>
                  <td className="py-3.5 px-5 font-bold text-[#22322F] tabular-nums whitespace-nowrap">
                    {reading.value}{' '}
                    <span className="font-normal text-xs text-[#22322F]/65">
                      mg/dL
                    </span>
                  </td>
                  <td className="py-3.5 px-5">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${indicator.badgeClass}`}
                    >
                      {indicator.label}
                    </span>
                  </td>
                  {showActions && (
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => onEdit(reading)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#D5E8E4] bg-white px-2.5 py-1.5 text-xs font-medium text-[#17544D] hover:bg-[#F0F6F6] transition-colors"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(reading)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {readings.map((reading) => {
          const indicator = getGlucoseIndicator(reading.value);
          return (
            <div
              key={reading.id}
              className="rounded-2xl border border-[#D5E8E4] bg-white p-4 shadow-card"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-[#17544D]">
                    {formatDisplayDate(reading.date)}
                  </p>
                  <SlotBadge slot={reading.slot} />
                </div>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${indicator.badgeClass}`}
                >
                  {indicator.label}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between pt-3 border-t border-[#F0F6F6]">
                <p className="text-xl font-bold text-[#22322F]">
                  {reading.value}{' '}
                  <span className="text-xs font-normal text-[#22322F]/65">
                    mg/dL
                  </span>
                </p>

                {showActions && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(reading)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#D5E8E4] px-3 py-1.5 text-xs font-medium text-[#17544D] hover:bg-[#F0F6F6]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(reading)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
