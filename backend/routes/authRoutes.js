import { Router } from 'express';
import { getCurrentUser, login, register } from '../controllers/authController.js';
import { authenticate, requireDatabase } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireDatabase);
router.post('/register', register);
router.post('/login', login);
router.get('/me', authenticate, getCurrentUser);

export default router;
