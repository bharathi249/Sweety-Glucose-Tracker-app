import * as readingService from '../services/readingService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const create = asyncHandler(async (req, res) => {
  const reading = await readingService.createReading(req.user.id, req.validatedBody);
  res.status(201).json({
    success: true,
    message: 'Glucose reading added successfully.',
    data: { reading },
  });
});

export const list = asyncHandler(async (req, res) => {
  const result = await readingService.getReadings(req.user.id, req.validatedQuery);
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const getOne = asyncHandler(async (req, res) => {
  const reading = await readingService.getReadingById(req.user.id, req.params.id);
  res.status(200).json({
    success: true,
    data: { reading },
  });
});

export const update = asyncHandler(async (req, res) => {
  const reading = await readingService.updateReading(
    req.user.id,
    req.params.id,
    req.validatedBody
  );
  res.status(200).json({
    success: true,
    message: 'Glucose reading updated successfully.',
    data: { reading },
  });
});

export const remove = asyncHandler(async (req, res) => {
  const deleted = await readingService.deleteReading(req.user.id, req.params.id);
  res.status(200).json({
    success: true,
    message: 'Glucose reading deleted successfully.',
    data: deleted,
  });
});
