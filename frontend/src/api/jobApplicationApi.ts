import client from './client';
import { JobApplication, CreateJobApplicationDto } from '@/types/jobApplication';

type ApiResponse<T> = { success: boolean; data: T };

export async function getAllJobApplications(): Promise<JobApplication[]> {
  const { data } = await client.get<ApiResponse<JobApplication[]>>('/job-applications');
  return data.data;
}

export async function createJobApplication(dto: CreateJobApplicationDto): Promise<JobApplication> {
  const { data } = await client.post<ApiResponse<JobApplication>>('/job-applications', dto);
  return data.data;
}

export async function updateJobApplication(
  id: string,
  dto: Partial<CreateJobApplicationDto>
): Promise<JobApplication> {
  const { data } = await client.patch<ApiResponse<JobApplication>>(`/job-applications/${id}`, dto);
  return data.data;
}

export async function deleteJobApplication(id: string): Promise<void> {
  await client.delete(`/job-applications/${id}`);
}
