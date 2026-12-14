import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';

export const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret) {
    if (process.env.NODE_ENV === 'test') {
      return 'devtrack-test-jwt-secret';
    }
    throw new AppError('JWT_SECRET is not configured on the server', 500);
  }
  return secret;
};

/**
 * Protects private routes by verifying the Bearer JWT token.
 */
export const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('Not authorized. Please log in to continue.', 401);
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    throw new AppError('Not authorized. Authentication token is missing.', 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(token, getJwtSecret());
  } catch {
    throw new AppError('Invalid or expired session token. Please log in again.', 401);
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    throw new AppError('User account no longer exists.', 401);
  }

  req.user = user;
  next();
});
