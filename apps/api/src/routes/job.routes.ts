import { Router } from 'express';
import {
  getAllJobs, getJobById, createJob, updateJob, deleteJob,
  getMyJobs, getJobApplicants,
} from '../controllers/job.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createJobSchema, updateJobSchema } from '../validators/schemas';

const router = Router();

// Public routes
router.get('/', getAllJobs);

// Recruiter-only routes
router.post('/', authenticate, authorize('RECRUITER'), validate(createJobSchema), createJob);
router.put('/:id', authenticate, authorize('RECRUITER'), validate(updateJobSchema), updateJob);
router.delete('/:id', authenticate, authorize('RECRUITER'), deleteJob);
router.get('/recruiter/my-jobs', authenticate, authorize('RECRUITER'), getMyJobs);
router.get('/:id/applicants', authenticate, authorize('RECRUITER'), getJobApplicants);

// Public detail route (after specific recruiter routes)
router.get('/:id', getJobById);

export { router as jobRouter };
