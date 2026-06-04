import { Router } from 'express';
import { getProfile, updateProfile } from '../controllers/recruiter.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { updateRecruiterSchema } from '../validators/schemas';

const router = Router();

router.use(authenticate, authorize('RECRUITER'));

router.get('/profile', getProfile);
router.put('/profile', validate(updateRecruiterSchema), updateProfile);

export { router as recruiterRouter };
