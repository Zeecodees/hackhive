import { Request, Response, NextFunction } from 'express';
import { verifyAdminToken } from '../utils/crypto.js';

/**
 * Middleware to strictly protect Admin API endpoints.
 * Requires a valid signed admin session token in 'x-admin-token' or 'Authorization: Bearer ...'.
 */
export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  const adminTokenHeader = req.headers['x-admin-token'];
  const authHeader = req.headers['authorization'];
  const bearerToken =
    typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : null;

  const token =
    typeof adminTokenHeader === 'string' && adminTokenHeader.trim()
      ? adminTokenHeader.trim()
      : bearerToken;
  const role = req.headers['x-admin-role'];

  const verified = token ? verifyAdminToken(token) : null;
  if (!verified) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: Valid administrator credentials or session token required to access this endpoint.',
    });
  }

  if (role && role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: Student accounts do not have permission to access administrator resources.',
    });
  }

  next();
};
