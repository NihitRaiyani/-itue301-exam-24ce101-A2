import { Router } from 'express';
import { listDoctors, updateDoctor } from '../controllers/doctorController.js';
import { authGuard, requireDatabase } from '../middleware/authGuard.js';
import { authorize } from '../middleware/authorize.js';

const router = Router();

router.use(requireDatabase);
router.get('/', listDoctors);
router.patch('/:id', authGuard, authorize('doctor', 'admin'), updateDoctor);

export default router;
