/**
 * Centralized Express error-handling middleware.
 * Normalizes Mongoose, malformed JSON, and custom HTTP errors into consistent JSON responses.
 */
const errorMiddleware = (err, req, res, next) => {
  let statusCode = err.statusCode || (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500);
  let message = err.message || 'Internal server error';
  let errors;

  // Malformed JSON payload from express.json()
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Malformed JSON request body';
  }

  // Mongoose invalid ObjectId or type cast failure
  if (err.name === 'CastError') {
    statusCode = 400;
    message = err.path === '_id' ? 'Invalid task ID format' : `Invalid value for ${err.path}`;
  }

  // Mongoose schema validation failure
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const messages = Object.values(err.errors).map((val) => val.message);
    message = messages[0] || 'Validation failed';
    errors = messages;
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    message = `Duplicate value for ${field}`;
  }

  const responseBody = {
    success: false,
    message: statusCode === 500 && process.env.NODE_ENV === 'production' ? 'Internal server error' : message,
  };

  if (errors && errors.length > 0) {
    responseBody.errors = errors;
  }

  if (process.env.NODE_ENV === 'development' && statusCode === 500) {
    responseBody.stack = err.stack;
  }

  res.status(statusCode).json(responseBody);
};

export default errorMiddleware;
