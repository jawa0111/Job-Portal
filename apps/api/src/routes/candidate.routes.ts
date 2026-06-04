import { Router } from 'express';
import {
  getProfile, updateProfile, uploadResume, deleteResume,
  addExperience, updateExperience, deleteExperience,
  addEducation, updateEducation, deleteEducation,
} from '../controllers/candidate.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { updateCandidateSchema, experienceSchema, educationSchema } from '../validators/schemas';
import { upload } from '../utils/multer';

const router = Router();

// All routes require authentication + candidate role
router.use(authenticate, authorize('CANDIDATE'));

router.get('/profile', getProfile);
router.put('/profile', validate(updateCandidateSchema), updateProfile);

router.post('/resume', upload.single('resume'), uploadResume);
router.delete('/resume', deleteResume);

router.post('/experience', validate(experienceSchema), addExperience);
router.put('/experience/:id', validate(experienceSchema), updateExperience);
router.delete('/experience/:id', deleteExperience);

router.post('/education', validate(educationSchema), addEducation);
router.put('/education/:id', validate(educationSchema), updateEducation);
router.delete('/education/:id', deleteEducation);

export { router as candidateRouter };
