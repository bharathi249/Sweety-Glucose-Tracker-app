import { z } from 'zod';
import { isValidDateString } from '../utils/dateUtils.js';

export const reportQuerySchema = z.object({
  date: z
    .string({ required_error: 'Date query parameter is required.' })
    .trim()
    .min(1, 'Date query parameter is required.')
    .refine((val) => isValidDateString(val), {
      message: 'Please provide a valid date in YYYY-MM-DD format.',
    }),
});

export const monthToDateQuerySchema = z
  .object({
    date: z
      .string()
      .trim()
      .optional()
      .refine((val) => !val || isValidDateString(val), {
        message: 'Please provide a valid date in YYYY-MM-DD format.',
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
  })
  .superRefine((data, ctx) => {
    const hasRange = Boolean(data.startDate || data.endDate);
    if (hasRange) {
      if (!data.startDate || !data.endDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Both startDate and endDate are required for a custom range.',
          path: ['startDate'],
        });
        return;
      }
      if (data.startDate > data.endDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Start date cannot be after end date.',
          path: ['startDate'],
        });
      }
      return;
    }

    if (!data.date) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Date query parameter is required.',
        path: ['date'],
      });
    }
  });
