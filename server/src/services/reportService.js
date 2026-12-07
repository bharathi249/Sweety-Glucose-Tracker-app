import prisma from '../config/db.js';
import {
  getMonthToDateRange,
  getPreviousMonthRange,
  toUtcDate,
} from '../utils/dateUtils.js';
import { serializeReading, sortReadingsByDateAndSlot } from './readingService.js';

export function calculateGlucoseStats(readings) {
  if (!readings || readings.length === 0) {
    return {
      totalReadings: 0,
      highest: null,
      lowest: null,
      average: null,
    };
  }

  let highest = -Infinity;
  let lowest = Infinity;
  let sum = 0;

  for (const reading of readings) {
    const val = reading.value;
    if (val > highest) highest = val;
    if (val < lowest) lowest = val;
    sum += val;
  }

  const average = Number((sum / readings.length).toFixed(1));

  return {
    totalReadings: readings.length,
    highest,
    lowest,
    average,
  };
}

export async function getDailyReport(userId, dateStr) {
  const readings = await prisma.glucoseReading.findMany({
    where: {
      userId,
      date: toUtcDate(dateStr),
    },
  });

  const sorted = sortReadingsByDateAndSlot(readings, 'asc').map(serializeReading);

  return {
    reportType: 'daily',
    selectedDate: dateStr,
    startDate: dateStr,
    endDate: dateStr,
    stats: calculateGlucoseStats(sorted),
    readings: sorted,
  };
}

export async function getMonthToDateReport(userId, queryOrDate) {
  const isString = typeof queryOrDate === 'string';
  const dateStr = isString ? queryOrDate : queryOrDate.date;
  const customStart = !isString ? queryOrDate.startDate : undefined;
  const customEnd = !isString ? queryOrDate.endDate : undefined;

  const { startDate, endDate } =
    customStart && customEnd
      ? { startDate: customStart, endDate: customEnd }
      : getMonthToDateRange(dateStr);

  const readings = await prisma.glucoseReading.findMany({
    where: {
      userId,
      date: {
        gte: toUtcDate(startDate),
        lte: toUtcDate(endDate),
      },
    },
    orderBy: [{ date: 'asc' }],
  });

  const sorted = sortReadingsByDateAndSlot(readings, 'asc').map(serializeReading);

  return {
    reportType: 'month-to-date',
    selectedDate: dateStr || endDate,
    startDate,
    endDate,
    stats: calculateGlucoseStats(sorted),
    readings: sorted,
  };
}

export async function getMonthlyReport(userId, dateStr) {
  const { startDate, endDate } = getPreviousMonthRange(dateStr);

  const readings = await prisma.glucoseReading.findMany({
    where: {
      userId,
      date: {
        gte: toUtcDate(startDate),
        lte: toUtcDate(endDate),
      },
    },
    orderBy: [{ date: 'asc' }],
  });

  const sorted = sortReadingsByDateAndSlot(readings, 'asc').map(serializeReading);

  return {
    reportType: 'monthly',
    selectedDate: dateStr,
    startDate,
    endDate,
    stats: calculateGlucoseStats(sorted),
    readings: sorted,
  };
}
