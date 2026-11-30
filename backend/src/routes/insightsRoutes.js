import { Router } from 'express';
import { activity, analytics, dashboard } from '../controllers/insightsController.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(protect);
router.get('/dashboard', asyncHandler(dashboard));
router.get('/analytics', asyncHandler(analytics));
router.get('/activity', asyncHandler(activity));
export default router;
