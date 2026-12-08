import { Router } from 'express';
import { getDoctorById, listDoctors } from '../controllers/doctorController.js';
import { requireDatabase } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireDatabase);
router.get('/', listDoctors);
router.get('/:id', getDoctorById);

export default router;
