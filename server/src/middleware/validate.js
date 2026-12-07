export const validateBody = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const errors = {};
    for (const issue of result.error.issues) {
      const field = issue.path[0] || 'form';
      if (!errors[field]) {
        errors[field] = issue.message;
      }
    }
    const firstMessage = result.error.issues[0]?.message || 'Validation failed.';
    return res.status(400).json({
      success: false,
      message: firstMessage,
      errors,
    });
  }
  req.validatedBody = result.data;
  return next();
};

export const validateQuery = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.query);
  if (!result.success) {
    const errors = {};
    for (const issue of result.error.issues) {
      const field = issue.path[0] || 'query';
      if (!errors[field]) {
        errors[field] = issue.message;
      }
    }
    const firstMessage = result.error.issues[0]?.message || 'Invalid query parameters.';
    return res.status(400).json({
      success: false,
      message: firstMessage,
      errors,
    });
  }
  req.validatedQuery = result.data;
  return next();
};
