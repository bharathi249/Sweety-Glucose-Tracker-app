import * as reportService from '../services/reportService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const daily = asyncHandler(async (req, res) => {
  const report = await reportService.getDailyReport(
    req.user.id,
    req.validatedQuery.date
  );
  res.status(200).json({
    success: true,
    data: report,
  });
});

export const monthToDate = asyncHandler(async (req, res) => {
  const report = await reportService.getMonthToDateReport(
    req.user.id,
    req.validatedQuery
  );
  res.status(200).json({
    success: true,
    data: report,
  });
});

export const monthly = asyncHandler(async (req, res) => {
  const report = await reportService.getMonthlyReport(
    req.user.id,
    req.validatedQuery.date
  );
  res.status(200).json({
    success: true,
    data: report,
  });
});
