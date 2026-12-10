import express from 'express';
import {
  adminLogin,
  getDashboardStats,
  downloadProjectZip,
  getRegistrations,
  getRegistrationStats,
  getRegistrationById,
  updateRegistrationStatus
} from '../controllers/adminController.js';
import { requireAdmin } from '../middleware/adminAuth.js';

const router = express.Router();

// Public Admin Login endpoint
router.post('/login', adminLogin);

// Protected Admin Endpoints - Require valid admin session
router.get('/stats', requireAdmin, getDashboardStats);
router.get('/download-zip', requireAdmin, downloadProjectZip);

// Hackathon Registrations Management
router.get('/registrations', requireAdmin, getRegistrations);
router.get('/registrations/stats', requireAdmin, getRegistrationStats);
router.get('/registrations/:id', requireAdmin, getRegistrationById);
router.patch('/registrations/:id/status', requireAdmin, updateRegistrationStatus);

export default router;
