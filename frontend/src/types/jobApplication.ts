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

export const JOB_CATEGORY_COLORS: Record<string, { bg: string; color: string }> = {
  'Frontend Engineer':         { bg: '#dbeafe', color: '#1d4ed8' },
  'React Developer':           { bg: '#cffafe', color: '#155e75' },
  'Backend Engineer':          { bg: '#dcfce7', color: '#15803d' },
  'Node.js Developer':         { bg: '#d1fae5', color: '#065f46' },
  'Full Stack Engineer':       { bg: '#ccfbf1', color: '#0f766e' },
  'DevOps Engineer':           { bg: '#fed7aa', color: '#c2410c' },
  'Cloud Engineer':            { bg: '#e0f2fe', color: '#0369a1' },
  'Site Reliability Engineer': { bg: '#fef3c7', color: '#b45309' },
  'Platform Engineer':         { bg: '#ecfccb', color: '#4d7c0f' },
  'AI / ML Engineer':          { bg: '#ede9fe', color: '#6d28d9' },
  'Data Engineer':             { bg: '#e9d5ff', color: '#7e22ce' },
  'Data Scientist':            { bg: '#fae8ff', color: '#a21caf' },
  'Mobile Developer':          { bg: '#fce7f3', color: '#be185d' },
  'React Native Developer':    { bg: '#ffe4e6', color: '#be123c' },
  'Security Engineer':         { bg: '#fee2e2', color: '#dc2626' },
  'QA Engineer':               { bg: '#fef9c3', color: '#92400e' },
  'Software Engineer':         { bg: '#e0e7ff', color: '#4338ca' },
  'Solutions Architect':       { bg: '#fffbeb', color: '#78350f' },
  'UI/UX Designer':            { bg: '#fdf4ff', color: '#c026d3' },
  'Product Manager':           { bg: '#f1f5f9', color: '#334155' },
  'Other':                     { bg: '#f3f4f6', color: '#6b7280' },
};

export const getCategoryColor = (category: string): { bg: string; color: string } =>
  JOB_CATEGORY_COLORS[category] ?? { bg: '#f3f4f6', color: '#6b7280' };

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
