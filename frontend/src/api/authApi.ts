import client from './client';

type ApiResponse<T> = { success: boolean; data: T };

export interface AuthUser {
  email: string;
}

export interface UserRecord {
  _id: string;
  email: string;
  createdAt: string;
}

export async function loginUser(email: string, password: string): Promise<AuthUser> {
  const { data } = await client.post<ApiResponse<AuthUser>>('/auth/login', { email, password });
  return data.data;
}

export async function logoutUser(): Promise<void> {
  await client.post('/auth/logout');
}

export async function getMe(): Promise<AuthUser> {
  const { data } = await client.get<ApiResponse<AuthUser>>('/auth/me');
  return data.data;
}

export async function listUsers(): Promise<UserRecord[]> {
  const { data } = await client.get<ApiResponse<UserRecord[]>>('/auth/users');
  return data.data;
}

export async function createUser(email: string, password: string): Promise<AuthUser> {
  const { data } = await client.post<ApiResponse<AuthUser>>('/auth/users', { email, password });
  return data.data;
}

export async function updateUser(
  id: string,
  payload: { email?: string; newPassword?: string }
): Promise<AuthUser> {
  const { data } = await client.patch<ApiResponse<AuthUser>>(`/auth/users/${id}`, payload);
  return data.data;
}

export async function deleteUser(id: string): Promise<void> {
  await client.delete(`/auth/users/${id}`);
}
