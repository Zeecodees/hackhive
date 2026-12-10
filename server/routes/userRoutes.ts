import express from 'express';

import {
  loginUser,
  signupUser,
  getUsers,
  getUserById,
  updateUserProfile,
  toggleBlockUser,
  deleteUser,
  createAdmin
} from '../controllers/userController.js';
import { requireAdmin } from '../middleware/adminAuth.js';

const router = express.Router();

// Student Authentication
router.post('/login', loginUser);
router.post('/signup', signupUser);

// User Profiles
router.get('/', getUsers);
router.get('/:id', getUserById);
router.put('/:id', updateUserProfile);

// Admin-only user management actions
router.put('/:id/block', requireAdmin, toggleBlockUser);
router.delete('/:id', requireAdmin, deleteUser);
router.post('/create-admin', requireAdmin, createAdmin);

export default router;