import { Router } from 'express';
import { getCurrentUser, login, register } from '../controllers/authController.js';
import { authGuard, requireDatabase } from '../middleware/authGuard.js';

const router = Router();

router.use(requireDatabase);
router.post('/register', register);
router.post('/login', login);
router.get('/me', authGuard, getCurrentUser);

export default router;
