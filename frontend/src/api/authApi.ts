import client from './client';

type ApiResponse<T> = { success: boolean; data: T };

export interface AuthUser {
  email: string;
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

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await client.patch('/auth/password', { currentPassword, newPassword });
}

export async function createUser(email: string, password: string): Promise<AuthUser> {
  const { data } = await client.post<ApiResponse<AuthUser>>('/auth/users', { email, password });
  return data.data;
}
