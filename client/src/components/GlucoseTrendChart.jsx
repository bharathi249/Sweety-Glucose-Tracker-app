import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { READING_SLOTS } from '../utils/constants';
import { formatDisplayDate } from '../utils/dateUtils';

const SLOT_SERIES = [
  { key: 'Morning (fasting)', short: 'Morning', color: '#4CC9A7' },
  { key: 'After breakfast', short: 'Breakfast', color: '#17544D' },
  { key: 'After lunch', short: 'Lunch', color: '#E56B55' },
  { key: 'After dinner', short: 'Dinner', color: '#556865' },
];

function formatShortDay(dateStr) {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return dateStr;
  const utc = new Date(Date.UTC(year, month - 1, day));
  return utc.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

function DailyAverageTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;

  return (
    <div className="rounded-xl border border-[#4CC9A7] bg-white px-3.5 py-2.5 shadow-lg text-xs text-[#22322F] min-w-[190px]">
      <p className="font-bold text-[#17544D] mb-1">
        {formatDisplayDate(item.date)}
      </p>
      <div className="flex items-center justify-between gap-4 py-0.5">
        <span className="text-[#22322F]/70">Daily Average</span>
        <span className="font-bold text-[#22322F]">{item.average} mg/dL</span>
      </div>
      <div className="flex items-center justify-between gap-4 py-0.5 border-b border-[#F0F6F6] pb-1.5 mb-1.5">
        <span className="text-[#22322F]/70">Range (Low – High)</span>
        <span className="font-semibold text-[#22322F]">
          {item.min} – {item.max}
        </span>
      </div>
      <div className="space-y-0.5">
        {READING_SLOTS.map((slot) =>
          item.slots[slot] !== undefined ? (
            <div key={slot} className="flex items-center justify-between gap-3">
              <span className="text-[#22322F]/70">{slot}</span>
              <span className="font-medium text-[#22322F]">
                {item.slots[slot]} mg/dL
              </span>
            </div>
          ) : null
        )}
      </div>
    </div>
  );
}

export default function GlucoseTrendChart({
  readings = [],
  title = 'Glucose Trend',
}) {
  const [viewMode, setViewMode] = useState('dailyAvg');

  const { isSingleDay, dailySummaryData, singleDayData } = useMemo(() => {
    if (!readings || readings.length === 0) {
      return { isSingleDay: false, dailySummaryData: [], singleDayData: [] };
    }

    const byDate = new Map();
    for (const r of readings) {
      if (!byDate.has(r.date)) {
        byDate.set(r.date, []);
      }
      byDate.get(r.date).push(r);
    }

    const sortedDates = [...byDate.keys()].sort();
    const singleDay = sortedDates.length === 1;

    const dailyRows = sortedDates.map((date) => {
      const dayReadings = byDate.get(date);
      let sum = 0;
      let min = Infinity;
      let max = -Infinity;
      const slots = {};

      for (const item of dayReadings) {
        sum += item.value;
        if (item.value < min) min = item.value;
        if (item.value > max) max = item.value;
        slots[item.slot] = item.value;
      }

      return {
        date,
        label: formatShortDay(date),
        average: Number((sum / dayReadings.length).toFixed(1)),
        min,
        max,
        count: dayReadings.length,
        slots,
        ...slots,
      };
    });

    const singleRows = READING_SLOTS.filter((slot) =>
      readings.some((r) => r.slot === slot)
    ).map((slot) => {
      const match = readings.find((r) => r.slot === slot);
      return {
        slot,
        shortSlot: slot.replace('Morning (fasting)', 'Morning'),
        value: match.value,
      };
    });

    return {
      isSingleDay: singleDay,
      dailySummaryData: dailyRows,
      singleDayData: singleRows,
    };
  }, [readings]);

  if (!readings || readings.length === 0) return null;

  return (
    <div className="rounded-2xl border border-[#D5E8E4] bg-white p-5 shadow-card">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-semibold text-[#22322F]">{title}</h3>
          <p className="text-xs text-[#22322F]/65 mt-0.5">
            {isSingleDay
              ? 'Readings by time slot (mg/dL)'
              : viewMode === 'dailyAvg'
                ? 'Smooth daily average across all recorded slots (hover any day for details)'
                : 'Separate trend lines for each meal slot'}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {!isSingleDay && (
            <div
              role="group"
              aria-label="Chart view mode"
              className="inline-flex rounded-xl bg-[#F0F6F6] p-1 border border-[#D5E8E4]"
            >
              <button
                type="button"
                onClick={() => setViewMode('dailyAvg')}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                  viewMode === 'dailyAvg'
                    ? 'bg-[#17544D] text-white shadow-sm'
                    : 'text-[#22322F] hover:bg-white/70'
                }`}
              >
                Daily Average
              </button>
              <button
                type="button"
                onClick={() => setViewMode('bySlot')}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                  viewMode === 'bySlot'
                    ? 'bg-[#17544D] text-white shadow-sm'
                    : 'text-[#22322F] hover:bg-white/70'
                }`}
              >
                By Meal Slot
              </button>
            </div>
          )}

          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0F6F6] px-3 py-1 text-xs font-medium text-[#17544D] border border-[#D5E8E4]">
            <span className="h-2 w-2 rounded-full bg-[#4CC9A7]" />
            70–140 Target
          </span>
        </div>
      </div>

      <div className="h-56 sm:h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {isSingleDay ? (
            <BarChart
              data={singleDayData}
              margin={{ top: 10, right: 16, left: -12, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#D5E8E4" />
              <ReferenceArea y1={70} y2={140} fill="#E4F5F0" fillOpacity={0.65} />
              <XAxis
                dataKey="shortSlot"
                tick={{ fill: '#22322F', fontSize: 12 }}
                axisLine={{ stroke: '#B8D9D2' }}
                tickLine={false}
              />
              <YAxis
                domain={[40, 'auto']}
                tick={{ fill: '#22322F', fontSize: 12 }}
                axisLine={{ stroke: '#B8D9D2' }}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#4CC9A7',
                  borderRadius: '12px',
                  color: '#22322F',
                  fontSize: '12px',
                }}
                formatter={(value) => [`${value} mg/dL`, 'Glucose']}
              />
              <Bar
                dataKey="value"
                fill="#17544D"
                radius={[8, 8, 0, 0]}
                maxBarSize={56}
              />
            </BarChart>
          ) : viewMode === 'dailyAvg' ? (
            <AreaChart
              data={dailySummaryData}
              margin={{ top: 10, right: 16, left: -12, bottom: 4 }}
            >
              <defs>
                <linearGradient id="medcareGlucoseArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4CC9A7" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#4CC9A7" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#D5E8E4" />
              <ReferenceArea y1={70} y2={140} fill="#E4F5F0" fillOpacity={0.55} />
              <XAxis
                dataKey="label"
                minTickGap={18}
                tick={{ fill: '#22322F', fontSize: 12 }}
                axisLine={{ stroke: '#B8D9D2' }}
                tickLine={false}
              />
              <YAxis
                domain={['auto', 'auto']}
                tick={{ fill: '#22322F', fontSize: 12 }}
                axisLine={{ stroke: '#B8D9D2' }}
                tickLine={false}
              />
              <Tooltip content={<DailyAverageTooltip />} />
              <Area
                type="monotone"
                dataKey="average"
                name="Daily Average"
                stroke="#17544D"
                strokeWidth={2.5}
                fill="url(#medcareGlucoseArea)"
                dot={{ fill: '#4CC9A7', stroke: '#17544D', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: '#E56B55', stroke: '#17544D' }}
              />
            </AreaChart>
          ) : (
            <LineChart
              data={dailySummaryData}
              margin={{ top: 10, right: 16, left: -12, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#D5E8E4" />
              <ReferenceArea y1={70} y2={140} fill="#E4F5F0" fillOpacity={0.55} />
              <XAxis
                dataKey="label"
                minTickGap={18}
                tick={{ fill: '#22322F', fontSize: 12 }}
                axisLine={{ stroke: '#B8D9D2' }}
                tickLine={false}
              />
              <YAxis
                domain={['auto', 'auto']}
                tick={{ fill: '#22322F', fontSize: 12 }}
                axisLine={{ stroke: '#B8D9D2' }}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#4CC9A7',
                  borderRadius: '12px',
                  color: '#22322F',
                  fontSize: '12px',
                }}
                formatter={(value, name) => [`${value} mg/dL`, name]}
                labelFormatter={(_, payload) =>
                  payload?.[0]?.payload
                    ? formatDisplayDate(payload[0].payload.date)
                    : ''
                }
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              {SLOT_SERIES.map((series) => (
                <Line
                  key={series.key}
                  type="monotone"
                  dataKey={series.key}
                  name={series.short}
                  stroke={series.color}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                  connectNulls
                />
              ))}
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
