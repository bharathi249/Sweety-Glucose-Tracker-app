import { env } from '../config/env.js';

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error.';
  let errors = err.errors || null;

  // Handle Prisma known request errors cleanly
  if (err.code === 'P2002') {
    statusCode = 409;
    if (err.meta?.target?.includes('email')) {
      message = 'An account with this email already exists.';
      errors = { email: message };
    } else {
      message = 'Duplicate record conflict.';
    }
  } else if (err.code === 'P2025') {
    statusCode = 404;
    message = 'Requested record was not found.';
  } else if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON request body.';
  }

  if (env.nodeEnv !== 'test' && statusCode >= 500) {
    console.error('[Server Error]', err);
  }

  const payload = {
    success: false,
    message,
  };

  if (errors) {
    payload.errors = errors;
  }

  res.status(statusCode).json(payload);
};

export const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
};
