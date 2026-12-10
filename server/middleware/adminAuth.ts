import { Request, Response, NextFunction } from 'express';

export const ADMIN_SESSION_TOKEN = 'admin_session_token_hackhive_2026';

/**
 * Middleware to strictly protect Admin API endpoints.
 * Requires a valid admin session token in the 'x-admin-token' or 'Authorization: Bearer ...' header.
 * Rejects requests from unauthenticated callers (401) or student accounts (403).
 */
export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  const adminTokenHeader = req.headers['x-admin-token'];
  const authHeader = req.headers['authorization'];
  const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  const token = adminTokenHeader || bearerToken;
  const role = req.headers['x-admin-role'];

  // Check for admin token match
  if (!token || token !== ADMIN_SESSION_TOKEN) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: Valid administrator credentials or session token required to access this endpoint.'
    });
  }

  // Reject if an explicit non-admin role (e.g. student) was passed
  if (role && role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: Student accounts do not have permission to access administrator resources.'
    });
  }

  next();
};
