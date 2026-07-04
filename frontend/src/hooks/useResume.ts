import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getResumeById, updateSection, getAllResumes, deleteResume, renameResume } from '@/api/resumeApi';
import { ResumeSections, SectionName } from '../types/resume';

export type UpdateSectionVars = {
  [K in SectionName]: { sectionName: K; data: ResumeSections[K] };
}[SectionName];

export function useResumes() {
  return useQuery({ queryKey: ['resumes'], queryFn: getAllResumes });
}

export function useResume(id: string) {
  return useQuery({ queryKey: ['resume', id], queryFn: () => getResumeById(id), enabled: !!id });
}

export function useUpdateSection(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ sectionName, data }: UpdateSectionVars) =>
      updateSection(id, sectionName, data as ResumeSections[typeof sectionName]),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resume', id] });
    },
  });
}

export function useDeleteResume() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteResume(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
    },
  });
}

export function useRenameResume() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => renameResume(id, name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
    },
  });
}
