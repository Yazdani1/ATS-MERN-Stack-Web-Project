export type JobApplicationStatus = 'applied' | 'interview' | 'rejected' | 'offer' | 'other';

export interface JobApplication {
  _id: string;
  companyName: string;
  jobCategory: string;
  jobLink: string;
  status: JobApplicationStatus;
  appliedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateJobApplicationDto {
  companyName: string;
  jobCategory: string;
  jobLink: string;
  status?: JobApplicationStatus;
  appliedAt?: string;
}

export const STATUS_CONFIG: Record<JobApplicationStatus, { label: string; color: string; bg: string }> = {
  applied:   { label: 'Applied',             color: '#2563eb', bg: '#dbeafe' },
  interview: { label: 'Interview Invitation', color: '#d97706', bg: '#fef3c7' },
  rejected:  { label: 'Rejected',            color: '#dc2626', bg: '#fee2e2' },
  offer:     { label: 'Job Offer',           color: '#16a34a', bg: '#dcfce7' },
  other:     { label: 'Other',               color: '#6b7280', bg: '#f3f4f6' },
};

export const STATUS_OPTIONS = Object.entries(STATUS_CONFIG).map(([value, cfg]) => ({
  value: value as JobApplicationStatus,
  label: cfg.label,
}));

export const JOB_CATEGORIES = [
  'Frontend Engineer',
  'Backend Engineer',
  'Full Stack Engineer',
  'React Developer',
  'Node.js Developer',
  'DevOps Engineer',
  'Cloud Engineer',
  'AI / ML Engineer',
  'Data Engineer',
  'Data Scientist',
  'Mobile Developer',
  'React Native Developer',
  'Software Engineer',
  'QA Engineer',
  'Site Reliability Engineer',
  'Security Engineer',
  'Platform Engineer',
  'Solutions Architect',
  'UI/UX Designer',
  'Product Manager',
  'Other',
];
