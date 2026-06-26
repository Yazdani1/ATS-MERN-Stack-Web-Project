import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import resumeRoutes from './routes/resumeRoutes';
import jobApplicationRoutes from './routes/jobApplicationRoutes';
import authRoutes from './routes/authRoutes';
import { protect } from './middleware/authMiddleware';
import { User } from './models/User.model';
import { errorHandler } from './middleware/errorHandler';

const app = express();
const PORT = process.env.PORT ?? 5000;

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: process.env.CLIENT_URL ?? 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(cookieParser());

// Public
app.use('/api/auth', authRoutes);

// Protected
app.use('/api/resume', protect, resumeRoutes);
app.use('/api/job-applications', protect, jobApplicationRoutes);

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.use(errorHandler);

const seedAdminUser = async () => {
  const count = await User.countDocuments();
  if (count === 0) {
    const email = process.env.ADMIN_EMAIL ?? 'admin@example.com';
    const password = process.env.ADMIN_PASSWORD ?? 'Admin@123';
    const hashed = await bcrypt.hash(password, 12);
    await User.create({ email, password: hashed });
    console.log(`Default admin created → email: ${email}  password: ${password}`);
  }
};

mongoose
  .connect(process.env.MONGODB_URI ?? 'mongodb://localhost:27017/ats-resume')
  .then(async () => {
    console.log('MongoDB connected');
    await seedAdminUser();
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

export default app;
