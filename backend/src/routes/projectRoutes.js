import { Router } from 'express';
import { createProject, deleteProject, listProjects, updateProject } from '../controllers/projectController.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(protect);
router.route('/').get(asyncHandler(listProjects)).post(asyncHandler(createProject));
router.route('/:id').patch(asyncHandler(updateProject)).delete(asyncHandler(deleteProject));
export default router;
