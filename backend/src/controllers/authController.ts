import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.model';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../utils/AppError';

const JWT_SECRET = process.env.JWT_SECRET || 'ats-jwt-secret-change-in-production';

const cookieOpts = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body as { email: string; password: string };
  if (!email?.trim() || !password) throw new AppError('Email and password are required', 400);

  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user) throw new AppError('Invalid email or password', 401);

  const match = await bcrypt.compare(password, user.password);
  if (!match) throw new AppError('Invalid email or password', 401);

  const token = jwt.sign(
    { id: user._id.toString(), email: user.email },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
  res.cookie('token', token, cookieOpts);
  res.json({ success: true, data: { email: user.email } });
});

export const logout = (_req: Request, res: Response) => {
  res.clearCookie('token', { httpOnly: true, sameSite: 'strict' as const });
  res.json({ success: true, data: null });
};

export const me = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.id).select('-password');
  if (!user) throw new AppError('User not found', 404);
  res.json({ success: true, data: { email: user.email } });
});

export const createUser = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body as { email: string; password: string };
  if (!email?.trim() || !password) throw new AppError('Email and password are required', 400);
  if (password.length < 6) throw new AppError('Password must be at least 6 characters', 400);

  const exists = await User.findOne({ email: email.toLowerCase().trim() });
  if (exists) throw new AppError('A user with this email already exists', 400);

  const hashed = await bcrypt.hash(password, 12);
  const user = await User.create({ email: email.toLowerCase().trim(), password: hashed });
  res.status(201).json({ success: true, data: { email: user.email } });
});

export const listUsers = asyncHandler(async (_req: Request, res: Response) => {
  const users = await User.find().select('email createdAt').sort({ createdAt: 1 });
  res.json({ success: true, data: users });
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  if (req.params.id === req.user!.id) throw new AppError('You cannot delete your own account', 400);
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) throw new AppError('User not found', 404);
  res.json({ success: true, data: null });
});

export const updateUser = asyncHandler(async (req: Request, res: Response) => {
  const { email, newPassword } = req.body as { email?: string; newPassword?: string };

  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);

  if (!email?.trim() && !newPassword) throw new AppError('Nothing to update', 400);

  if (email?.trim()) {
    const emailClean = email.toLowerCase().trim();
    const conflict = await User.findOne({ email: emailClean, _id: { $ne: req.params.id } });
    if (conflict) throw new AppError('Email is already in use by another account', 400);
    user.email = emailClean;
  }

  if (newPassword) {
    if (newPassword.length < 6) throw new AppError('Password must be at least 6 characters', 400);
    user.password = await bcrypt.hash(newPassword, 12);
  }

  await user.save();
  res.json({ success: true, data: { email: user.email } });
});
