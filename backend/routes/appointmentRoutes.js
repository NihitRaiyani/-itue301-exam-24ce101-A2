import { Router } from 'express';
import {
  cancelAppointment,
  createAppointment,
  getDoctorAppointments,
  getDoctorBookedSlots,
  getMyAppointments,
  updateAppointmentStatus,
} from '../controllers/appointmentController.js';
import { authGuard, requireDatabase } from '../middleware/authGuard.js';
import { authorize } from '../middleware/authorize.js';
import { validateAppointment } from '../middleware/validateAppointment.js';

const router = Router();

router.use(requireDatabase);
router.use(authGuard);

router.get('/slots', getDoctorBookedSlots);
router.get('/my', authorize('patient'), getMyAppointments);
router.get('/doctor', authorize('doctor', 'admin'), getDoctorAppointments);

router.post('/', authorize('patient'), validateAppointment, createAppointment);
router.patch('/:id/cancel', authorize('patient'), cancelAppointment);
router.patch('/:id/status', authorize('doctor', 'admin'), updateAppointmentStatus);

export default router;
