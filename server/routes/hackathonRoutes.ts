import express from 'express';
import {
  getHackathons,
  getHackathonById,
  createHackathon,
  updateHackathon,
  deleteHackathon,
  registerHackathon,
  getMyRegistration
} from '../controllers/hackathonController.js';
import { requireAdmin } from '../middleware/adminAuth.js';

const router = express.Router();

router.get('/', getHackathons);
router.get('/:id', getHackathonById);
router.post('/:id/register', registerHackathon);
router.get('/:id/my-registration', getMyRegistration);

// Admin-only hackathon management routes
router.post('/', requireAdmin, createHackathon);
router.put('/:id', requireAdmin, updateHackathon);
router.delete('/:id', requireAdmin, deleteHackathon);

export default router;
