import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { listUsers, deleteUser, updateUser, createUser } from '@/api/authApi';

const QK = ['users'];

export function useUsers() {
  return useQuery({ queryKey: QK, queryFn: listUsers });
}

export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: { email?: string; newPassword?: string } }) =>
      updateUser(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: QK }),
  });
}

export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteUser(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: QK }),
  });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      createUser(email, password),
    onSuccess: () => qc.invalidateQueries({ queryKey: QK }),
  });
}
