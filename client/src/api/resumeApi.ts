import axios from 'axios';
import { Resume, ResumeListItem, ResumeSections, SectionName } from '../types/resume';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api',
});

export async function uploadResume(file: File): Promise<Resume> {
  const form = new FormData();
  form.append('cv', file);
  const { data } = await api.post<Resume>('/resume/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function getAllResumes(): Promise<ResumeListItem[]> {
  const { data } = await api.get<ResumeListItem[]>('/resume');
  return data;
}

export async function getResumeById(id: string): Promise<Resume> {
  const { data } = await api.get<Resume>(`/resume/${id}`);
  return data;
}

export async function updateSection<K extends SectionName>(
  id: string,
  sectionName: K,
  sectionData: ResumeSections[K]
): Promise<{ section: K; data: ResumeSections[K] }> {
  const { data } = await api.patch(`/resume/${id}/section/${sectionName}`, { data: sectionData });
  return data;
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

export async function getPreviewUrl(id: string): Promise<string> {
  return `${import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api'}/resume/${id}/preview`;
}
