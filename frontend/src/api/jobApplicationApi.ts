import axios from 'axios';
import { JobApplication, CreateJobApplicationDto } from '@/types/jobApplication';

type ApiResponse<T> = { success: boolean; data: T };

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api',
});

export async function getAllJobApplications(): Promise<JobApplication[]> {
  const { data } = await api.get<ApiResponse<JobApplication[]>>('/job-applications');
  return data.data;
}

export async function createJobApplication(dto: CreateJobApplicationDto): Promise<JobApplication> {
  const { data } = await api.post<ApiResponse<JobApplication>>('/job-applications', dto);
  return data.data;
}

export async function updateJobApplication(id: string, dto: Partial<CreateJobApplicationDto>): Promise<JobApplication> {
  const { data } = await api.patch<ApiResponse<JobApplication>>(`/job-applications/${id}`, dto);
  return data.data;
}

export async function deleteJobApplication(id: string): Promise<void> {
  await api.delete(`/job-applications/${id}`);
}
