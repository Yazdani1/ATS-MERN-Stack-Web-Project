import client from './client';
import { Resume, ResumeListItem, ResumeSections, SectionName, AtsAnalysis } from '@/types/resume';

type ApiResponse<T> = { success: boolean; data: T };

export async function uploadResume(file: File): Promise<Resume> {
  const form = new FormData();
  form.append('cv', file);
  const { data } = await client.post<ApiResponse<Resume>>('/resume/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.data;
}

export async function getAllResumes(): Promise<ResumeListItem[]> {
  const { data } = await client.get<ApiResponse<ResumeListItem[]>>('/resume');
  return data.data;
}

export async function getResumeById(id: string): Promise<Resume> {
  const { data } = await client.get<ApiResponse<Resume>>(`/resume/${id}`);
  return data.data;
}

export async function updateSection<K extends SectionName>(
  id: string,
  sectionName: K,
  sectionData: ResumeSections[K]
): Promise<void> {
  await client.patch(`/resume/${id}/section/${sectionName}`, { data: sectionData });
}

export async function deleteResume(id: string): Promise<void> {
  await client.delete(`/resume/${id}`);
}

export async function renameResume(id: string, name: string): Promise<void> {
  await client.patch(`/resume/${id}/rename`, { name });
}

export async function downloadResumePdf(id: string, fileName: string): Promise<Blob> {
  const { data } = await client.post(
    `/resume/${id}/download`,
    { fileName },
    { responseType: 'blob' }
  );
  return data;
}

export function getPreviewUrl(id: string): string {
  const base = (import.meta.env.VITE_API_URL as string) ?? '/api';
  return `${base}/resume/${id}/preview`;
}

export async function checkAtsScore(jobDescription: string): Promise<AtsAnalysis> {
  const { data } = await client.post<ApiResponse<AtsAnalysis>>('/resume/ats-check', { jobDescription });
  return data.data;
}

export async function uploadResumePhoto(resumeId: string, file: File): Promise<string> {
  const form = new FormData();
  form.append('photo', file);
  const { data } = await client.post<ApiResponse<{ photoUrl: string }>>(
    `/resume/${resumeId}/photo`,
    form,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  );
  return data.data.photoUrl;
}
