import { Request, Response } from 'express';
import { JobApplication, JobApplicationStatus } from '../models/JobApplication.model';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../utils/AppError';

export const getAll = asyncHandler(async (_req: Request, res: Response) => {
  const items = await JobApplication.find().sort({ appliedAt: -1, createdAt: -1 });
  res.json({ success: true, data: items });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const { companyName, jobCategory, jobLink, appliedAt } = req.body as {
    companyName: string;
    jobCategory?: string;
    jobLink?: string;
    appliedAt?: string;
  };
  const statusRaw = req.body.status as string | undefined;
  const validStatuses: JobApplicationStatus[] = ['applied', 'interview', 'rejected', 'offer', 'other'];
  const status: JobApplicationStatus = validStatuses.includes(statusRaw as JobApplicationStatus)
    ? (statusRaw as JobApplicationStatus)
    : 'applied';
  if (!companyName?.trim()) throw new AppError('Company name is required', 400);
  if (!jobCategory?.trim()) throw new AppError('Job category is required', 400);
  if (!jobLink?.trim()) throw new AppError('Job application link is required', 400);
  const item = await JobApplication.create({ companyName: companyName.trim(), jobCategory: jobCategory.trim(), jobLink: jobLink.trim(), status, appliedAt });
  res.status(201).json({ success: true, data: item });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const item = await JobApplication.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!item) throw new AppError('Job application not found', 404);
  res.json({ success: true, data: item });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const item = await JobApplication.findByIdAndDelete(req.params.id);
  if (!item) throw new AppError('Job application not found', 404);
  res.json({ success: true, data: null });
});
