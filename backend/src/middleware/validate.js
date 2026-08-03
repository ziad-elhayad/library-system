const { error } = require('../utils/response');

/**
 * Validate request body against a Zod schema
 */
const validate = (schema) => (req, res, next) => {
  try {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors = result.error.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      }));
      return error(res, 'Validation failed', 400, errors);
    }

    req.validated = result.data;
    next();
  } catch (err) {
    return error(res, 'Validation error', 400);
  }
};

module.exports = { validate };
