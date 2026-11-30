import { Router } from 'express';
import { getProfile, login, register, updateProfile } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.post('/register', asyncHandler(register));
router.post('/login', asyncHandler(login));
router.get('/me', protect, asyncHandler(getProfile));
router.patch('/me', protect, asyncHandler(updateProfile));
export default router;
