import { Router } from 'express';
import {
  applyToJob, getMyApplications, updateApplicationStatus, withdrawApplication,
} from '../controllers/application.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createApplicationSchema, updateApplicationStatusSchema } from '../validators/schemas';

const router = Router();

router.use(authenticate);

// Candidate routes
router.post('/', authorize('CANDIDATE'), validate(createApplicationSchema), applyToJob);
router.get('/my-applications', authorize('CANDIDATE'), getMyApplications);
router.put('/:id/withdraw', authorize('CANDIDATE'), withdrawApplication);

// Recruiter routes
router.put('/:id/status', authorize('RECRUITER'), validate(updateApplicationStatusSchema), updateApplicationStatus);

export { router as applicationRouter };
