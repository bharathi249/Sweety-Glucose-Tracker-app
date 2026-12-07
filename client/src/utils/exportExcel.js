import writeXlsxFile from 'write-excel-file/browser';
import { formatDisplayDate, getGlucoseIndicator } from './dateUtils';

const READINGS_HEADER = [
  { value: 'Date', fontWeight: 'bold', backgroundColor: '#E4F5F0', color: '#17544D' },
  { value: 'Time Slot', fontWeight: 'bold', backgroundColor: '#E4F5F0', color: '#17544D' },
  { value: 'Glucose Value (mg/dL)', fontWeight: 'bold', backgroundColor: '#E4F5F0', color: '#17544D' },
  { value: 'Status', fontWeight: 'bold', backgroundColor: '#E4F5F0', color: '#17544D' },
];

const READINGS_COLUMNS = [
  { width: 16 },
  { width: 22 },
  { width: 22 },
  { width: 14 },
];

function buildReadingRows(readings) {
  return readings.map((r) => {
    const indicator = getGlucoseIndicator(r.value);
    return [
      { value: formatDisplayDate(r.date) },
      { value: r.slot },
      { value: r.value, type: Number },
      { value: indicator.label },
    ];
  });
}

export async function exportReportToExcel({
  report,
  reportLabel = 'Glucose Report',
  rangeLabel = '',
}) {
  if (!report || !report.readings?.length) return;

  const { stats, readings, startDate, endDate, reportType } = report;

  const summaryRows = [
    [
      { value: 'Sweety – Blood Glucose Report', fontWeight: 'bold', fontSize: 13 },
      { value: '' },
    ],
    [
      { value: 'Report Type', fontWeight: 'bold' },
      { value: reportLabel },
    ],
    [
      { value: 'Date Range', fontWeight: 'bold' },
      { value: rangeLabel || `${startDate} – ${endDate}` },
    ],
    [
      { value: 'Total Readings', fontWeight: 'bold' },
      { value: stats.totalReadings ?? 0, type: Number },
    ],
    [
      { value: 'Average Glucose (mg/dL)', fontWeight: 'bold' },
      {
        value: stats.average !== null ? Number(stats.average.toFixed(1)) : 0,
        type: Number,
      },
    ],
    [
      { value: 'Highest Reading (mg/dL)', fontWeight: 'bold' },
      { value: stats.highest ?? 0, type: Number },
    ],
    [
      { value: 'Lowest Reading (mg/dL)', fontWeight: 'bold' },
      { value: stats.lowest ?? 0, type: Number },
    ],
  ];

  const safeRange =
    startDate === endDate ? startDate : `${startDate}-to-${endDate}`;
  const fileName = `sweety-${reportType}-report-${safeRange}.xlsx`;

  await writeXlsxFile(
    [
      {
        sheet: 'Summary',
        data: summaryRows,
        columns: [{ width: 28 }, { width: 32 }],
      },
      {
        sheet: 'Readings',
        data: [READINGS_HEADER, ...buildReadingRows(readings)],
        columns: READINGS_COLUMNS,
      },
    ],
    { worker: false }
  ).toFile(fileName);
}

export async function exportReadingsToExcel({ readings = [], filters = {} }) {
  if (!readings.length) return;

  const filterParts = [];
  if (filters.date) filterParts.push(filters.date);
  if (filters.slot) {
    filterParts.push(filters.slot.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
  }
  const suffix = filterParts.length > 0 ? filterParts.join('-') : 'all';
  const fileName = `sweety-glucose-readings-${suffix}.xlsx`;

  await writeXlsxFile(
    [READINGS_HEADER, ...buildReadingRows(readings)],
    {
      sheet: 'Glucose Readings',
      columns: READINGS_COLUMNS,
    },
    { worker: false }
  ).toFile(fileName);
}
