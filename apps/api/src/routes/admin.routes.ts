import { Router } from 'express';
import {
  getAllUsers, toggleUserStatus, deleteUser,
  getAllJobsAdmin, deleteJobAdmin, getStats,
} from '../controllers/admin.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/users', getAllUsers);
router.put('/users/:id/status', toggleUserStatus);
router.delete('/users/:id', deleteUser);
router.get('/jobs', getAllJobsAdmin);
router.delete('/jobs/:id', deleteJobAdmin);
router.get('/stats', getStats);

export { router as adminRouter };
