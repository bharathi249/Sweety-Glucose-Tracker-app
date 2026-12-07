import prisma from '../config/db.js';
import { AppError } from '../utils/AppError.js';
import { MAX_READINGS_PER_DAY, READING_SLOTS } from '../utils/constants.js';
import { formatDateOnly, toUtcDate } from '../utils/dateUtils.js';

export function duplicateSlotMessage(slot) {
  const article = slot.startsWith('A') ? 'an' : 'a';
  return `You already have ${article} ${slot} reading for this date.`;
}

export function serializeReading(reading) {
  return {
    id: reading.id,
    userId: reading.userId,
    date: formatDateOnly(reading.date),
    slot: reading.slot,
    value: reading.value,
    createdAt: reading.createdAt,
    updatedAt: reading.updatedAt,
  };
}

export function sortReadingsByDateAndSlot(readings, dateOrder = 'desc') {
  return [...readings].sort((a, b) => {
    const dateA = typeof a.date === 'string' ? a.date : formatDateOnly(a.date);
    const dateB = typeof b.date === 'string' ? b.date : formatDateOnly(b.date);

    if (dateA !== dateB) {
      return dateOrder === 'asc'
        ? dateA.localeCompare(dateB)
        : dateB.localeCompare(dateA);
    }

    return READING_SLOTS.indexOf(a.slot) - READING_SLOTS.indexOf(b.slot);
  });
}

export async function createReading(userId, { date, slot, value }) {
  const targetDate = toUtcDate(date);

  try {
    const created = await prisma.$transaction(
      async (tx) => {
        const existingForDate = await tx.glucoseReading.findMany({
          where: { userId, date: targetDate },
          select: { id: true, slot: true },
        });

        if (existingForDate.length >= MAX_READINGS_PER_DAY) {
          throw new AppError(
            'You can add only 4 readings per day.',
            400,
            { form: 'You can add only 4 readings per day.' }
          );
        }

        if (existingForDate.some((r) => r.slot === slot)) {
          const msg = duplicateSlotMessage(slot);
          throw new AppError(msg, 409, { slot: msg });
        }

        return tx.glucoseReading.create({
          data: {
            userId,
            date: targetDate,
            slot,
            value,
          },
        });
      },
      { isolationLevel: 'Serializable' }
    );

    return serializeReading(created);
  } catch (err) {
    if (err.code === 'P2002') {
      const msg = duplicateSlotMessage(slot);
      throw new AppError(msg, 409, { slot: msg });
    }
    throw err;
  }
}

export async function getReadings(userId, filters = {}) {
  const where = { userId };

  if (filters.date) {
    where.date = toUtcDate(filters.date);
  } else if (filters.startDate || filters.endDate) {
    where.date = {};
    if (filters.startDate) {
      where.date.gte = toUtcDate(filters.startDate);
    }
    if (filters.endDate) {
      where.date.lte = toUtcDate(filters.endDate);
    }
  }

  if (filters.slot) {
    where.slot = filters.slot;
  }

  const usePagination = filters.page !== undefined || filters.limit !== undefined;

  if (usePagination) {
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      prisma.glucoseReading.findMany({
        where,
        orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
        skip,
        take: limit,
      }),
      prisma.glucoseReading.count({ where }),
    ]);

    const sorted = sortReadingsByDateAndSlot(items, 'desc').map(serializeReading);

    return {
      readings: sorted,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  const items = await prisma.glucoseReading.findMany({
    where,
    orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
  });

  const sorted = sortReadingsByDateAndSlot(items, 'desc').map(serializeReading);

  return {
    readings: sorted,
    pagination: null,
  };
}

export async function getReadingById(userId, readingId) {
  const id = Number(readingId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError('Invalid reading ID.', 400);
  }

  const reading = await prisma.glucoseReading.findUnique({
    where: { id },
  });

  if (!reading) {
    throw new AppError('Glucose reading not found.', 404);
  }

  if (reading.userId !== userId) {
    throw new AppError('You do not have permission to access this reading.', 403);
  }

  return serializeReading(reading);
}

export async function updateReading(userId, readingId, { date, slot, value }) {
  const id = Number(readingId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError('Invalid reading ID.', 400);
  }

  const targetDate = toUtcDate(date);

  try {
    const updated = await prisma.$transaction(
      async (tx) => {
        const existing = await tx.glucoseReading.findUnique({
          where: { id },
        });

        if (!existing) {
          throw new AppError('Glucose reading not found.', 404);
        }

        if (existing.userId !== userId) {
          throw new AppError('You do not have permission to modify this reading.', 403);
        }

        const existingForDate = await tx.glucoseReading.findMany({
          where: { userId, date: targetDate },
          select: { id: true, slot: true },
        });

        const othersOnDate = existingForDate.filter((r) => r.id !== id);

        if (othersOnDate.length >= MAX_READINGS_PER_DAY) {
          throw new AppError(
            'You can add only 4 readings per day.',
            400,
            { form: 'You can add only 4 readings per day.' }
          );
        }

        if (othersOnDate.some((r) => r.slot === slot)) {
          const msg = duplicateSlotMessage(slot);
          throw new AppError(msg, 409, { slot: msg });
        }

        return tx.glucoseReading.update({
          where: { id },
          data: {
            date: targetDate,
            slot,
            value,
          },
        });
      },
      { isolationLevel: 'Serializable' }
    );

    return serializeReading(updated);
  } catch (err) {
    if (err.code === 'P2002') {
      const msg = duplicateSlotMessage(slot);
      throw new AppError(msg, 409, { slot: msg });
    }
    throw err;
  }
}

export async function deleteReading(userId, readingId) {
  const id = Number(readingId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError('Invalid reading ID.', 400);
  }

  const existing = await prisma.glucoseReading.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new AppError('Glucose reading not found.', 404);
  }

  if (existing.userId !== userId) {
    throw new AppError('You do not have permission to delete this reading.', 403);
  }

  await prisma.glucoseReading.delete({
    where: { id },
  });

  return { id };
}
