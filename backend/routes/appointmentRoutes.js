import { Router } from 'express';
import {
  cancelMyAppointment,
  createAppointment,
  getDoctorAppointments,
  getDoctorBookedSlots,
  getMyAppointments,
  updateAppointmentStatus,
} from '../controllers/appointmentController.js';
import { authenticate, requireDatabase, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireDatabase);
router.use(authenticate);

router.get('/slots', getDoctorBookedSlots);
router.get('/my', getMyAppointments);
router.post('/', createAppointment);
router.patch('/:appointmentNo/cancel', cancelMyAppointment);

router.get('/doctor', requireRole('doctor'), getDoctorAppointments);
router.patch('/:appointmentNo/status', requireRole('doctor'), updateAppointmentStatus);

export default router;
