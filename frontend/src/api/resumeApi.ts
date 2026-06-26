import axios from 'axios';
import { Resume, ResumeListItem, ResumeSections, SectionName, AtsAnalysis } from '@/types/resume';

type ApiResponse<T> = { success: boolean; data: T };

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api',
});

export async function uploadResume(file: File): Promise<Resume> {
  const form = new FormData();
  form.append('cv', file);
  const { data } = await api.post<ApiResponse<Resume>>('/resume/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.data;
}

export async function getAllResumes(): Promise<ResumeListItem[]> {
  const { data } = await api.get<ApiResponse<ResumeListItem[]>>('/resume');
  return data.data;
}

export async function getResumeById(id: string): Promise<Resume> {
  const { data } = await api.get<ApiResponse<Resume>>(`/resume/${id}`);
  return data.data;
}

export async function updateSection<K extends SectionName>(
  id: string,
  sectionName: K,
  sectionData: ResumeSections[K]
): Promise<void> {
  await api.patch(`/resume/${id}/section/${sectionName}`, { data: sectionData });
}

export async function deleteResume(id: string): Promise<void> {
  await api.delete(`/resume/${id}`);
}

export async function downloadResumePdf(id: string, fileName: string): Promise<Blob> {
  const { data } = await api.post(
    `/resume/${id}/download`,
    { fileName },
    { responseType: 'blob' }
  );
  return data;
}

export function getPreviewUrl(id: string): string {
  return `/api/resume/${id}/preview`;
}

export async function checkAtsScore(jobDescription: string): Promise<AtsAnalysis> {
  const { data } = await api.post<ApiResponse<AtsAnalysis>>('/resume/ats-check', { jobDescription });
  return data.data;
}
