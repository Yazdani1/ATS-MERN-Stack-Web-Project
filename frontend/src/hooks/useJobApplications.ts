import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getAllJobApplications,
  createJobApplication,
  updateJobApplication,
  deleteJobApplication,
} from '@/api/jobApplicationApi';
import { CreateJobApplicationDto } from '@/types/jobApplication';

const QK = ['job-applications'];

export function useJobApplications() {
  return useQuery({ queryKey: QK, queryFn: getAllJobApplications });
}

export function useCreateJobApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateJobApplicationDto) => createJobApplication(dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: QK }),
  });
}

export function useUpdateJobApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: Partial<CreateJobApplicationDto> }) =>
      updateJobApplication(id, dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: QK }),
  });
}

export function useDeleteJobApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteJobApplication(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: QK }),
  });
}
