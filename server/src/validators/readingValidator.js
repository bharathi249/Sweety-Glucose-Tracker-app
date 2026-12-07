import { z } from 'zod';
import {
  MAX_GLUCOSE_VALUE,
  MIN_GLUCOSE_VALUE,
  READING_SLOTS,
} from '../utils/constants.js';
import { isFutureDate, isValidDateString } from '../utils/dateUtils.js';

const glucoseValueSchema = z
  .any()
  .superRefine((val, ctx) => {
    if (
      val === undefined ||
      val === null ||
      (typeof val === 'string' && val.trim() === '')
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Please enter a glucose value.',
      });
      return;
    }

    if (typeof val === 'boolean') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Value must be between 40 and 600 mg/dl.',
      });
      return;
    }

    const num = typeof val === 'number' ? val : Number(String(val).trim());

    if (
      !Number.isFinite(num) ||
      !Number.isInteger(num) ||
      num < MIN_GLUCOSE_VALUE ||
      num > MAX_GLUCOSE_VALUE
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Value must be between 40 and 600 mg/dl.',
      });
    }
  })
  .transform((val) => Number(String(val).trim()));

const readingDateSchema = z
  .string({ required_error: 'Date is required.' })
  .trim()
  .min(1, 'Date is required.')
  .refine((val) => isValidDateString(val), {
    message: 'Please provide a valid date in YYYY-MM-DD format.',
  })
  .refine((val) => !isFutureDate(val), {
    message: 'Date cannot be in the future.',
  });

const readingSlotSchema = z
  .string({ required_error: 'Reading slot is required.' })
  .refine((val) => READING_SLOTS.includes(val), {
    message: `Reading slot must be one of: ${READING_SLOTS.join(', ')}.`,
  });

export const createReadingSchema = z.object({
  date: readingDateSchema,
  slot: readingSlotSchema,
  value: glucoseValueSchema,
});

export const updateReadingSchema = z.object({
  date: readingDateSchema,
  slot: readingSlotSchema,
  value: glucoseValueSchema,
});

export const readingQuerySchema = z.object({
  date: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || isValidDateString(val), {
      message: 'Please provide a valid date filter in YYYY-MM-DD format.',
    }),
  slot: z
    .string()
    .optional()
    .refine((val) => !val || READING_SLOTS.includes(val), {
      message: `Reading slot must be one of: ${READING_SLOTS.join(', ')}.`,
    }),
  startDate: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || isValidDateString(val), {
      message: 'Please provide a valid startDate in YYYY-MM-DD format.',
    }),
  endDate: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || isValidDateString(val), {
      message: 'Please provide a valid endDate in YYYY-MM-DD format.',
    }),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});
