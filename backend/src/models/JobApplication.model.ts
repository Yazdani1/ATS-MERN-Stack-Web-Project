import { Schema, model, Document } from 'mongoose';

export type JobApplicationStatus = 'applied' | 'interview' | 'rejected' | 'offer' | 'other';

export interface IJobApplication extends Document {
  companyName: string;
  jobCategory: string;
  jobLink: string;
  status: JobApplicationStatus;
  appliedAt: Date;
}

const JobApplicationSchema = new Schema<IJobApplication>(
  {
    companyName:  { type: String, required: true, trim: true },
    jobCategory:  { type: String, required: true, trim: true },
    jobLink:     { type: String, required: true, trim: true },
    status:      { type: String, enum: ['applied', 'interview', 'rejected', 'offer', 'other'], default: 'applied' },
    appliedAt:   { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const JobApplication = model<IJobApplication>('JobApplication', JobApplicationSchema);
