import { Router } from 'express';
import { login, logout, me, changePassword, createUser } from '../controllers/authController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.post('/login', login);
router.post('/logout', protect, logout);
router.get('/me', protect, me);
router.patch('/password', protect, changePassword);
router.post('/users', protect, createUser);

export default router;
