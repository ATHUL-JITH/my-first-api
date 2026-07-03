// middleware/errorHandler.js

const errorHandler = (err, req, res, next) => {

  // Default to 500 if no status code set
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Something went wrong';

  // MongoDB duplicate key error (e.g. same email twice)
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message = `${field} already exists — please use a different one`;
  }

  // MongoDB invalid ID format error
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ID format`;
  }

  // Mongoose validation error (required fields missing)
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map(e => e.message).join(', ');
  }

  res.status(statusCode).json({
    success: false,
    message,
    // only show full error details during development
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorHandler;