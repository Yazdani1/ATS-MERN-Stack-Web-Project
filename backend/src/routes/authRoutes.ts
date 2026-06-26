import { Router } from 'express';
import {
  login, logout, me,
  createUser, listUsers, deleteUser, updateUser,
} from '../controllers/authController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.post('/login', login);
router.post('/logout', protect, logout);
router.get('/me', protect, me);
router.get('/users', protect, listUsers);
router.post('/users', protect, createUser);
router.patch('/users/:id', protect, updateUser);
router.delete('/users/:id', protect, deleteUser);

export default router;
