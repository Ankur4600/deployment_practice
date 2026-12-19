import { apiRequest, mockDelay, setAccessToken, USE_MOCKS } from '@/lib/api-client';
import type { AuthUser } from '@/types/api';

/** Real: POST /auth/login | /register | /logout | /forgot-password | /reset-password | /verify-email | /resend-verification. Mock mode is for UI demos only. */
const roleFor = (email: string): AuthUser['role'] => (email.startsWith('admin@') ? 'ADMIN' : email.startsWith('student@') ? 'STUDENT' : 'USER');

export async function login(input: { email: string; password: string }): Promise<AuthUser> {
  if (!USE_MOCKS) {
    const r = await apiRequest<{ accessToken: string; user: AuthUser }>('/auth/login', { method: 'POST', body: JSON.stringify(input) });
    setAccessToken(r.accessToken); return r.user;
  }
  await mockDelay(600);
  return { id: 'mock-user', name: input.email.split('@')[0] ?? 'User', email: input.email, role: roleFor(input.email), emailVerified: true };
}
/** POST /auth/change-password — revokes all sessions server-side and returns fresh tokens so this device stays signed in. */
export async function changePassword(input: { currentPassword: string; newPassword: string }): Promise<void> {
  if (USE_MOCKS) { await mockDelay(500); return; }
  const r = await apiRequest<{ accessToken: string }>('/auth/change-password', { method: 'POST', body: JSON.stringify(input) });
  setAccessToken(r.accessToken);
}
export async function logout(): Promise<void> {
  if (!USE_MOCKS) await apiRequest<void>('/auth/logout', { method: 'POST', body: '{}' }).catch(() => undefined);
  setAccessToken(null);
}
export async function register(input: { name: string; email: string; password: string }): Promise<{ email: string }> {
  if (!USE_MOCKS) return apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(input) });
  await mockDelay(700); return { email: input.email };
}
export async function requestPasswordReset(email: string): Promise<void> {
  if (!USE_MOCKS) return apiRequest('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) });
  await mockDelay(600);
}
export async function resetPassword(input: { token: string; password: string }): Promise<void> {
  if (!USE_MOCKS) return apiRequest('/auth/reset-password', { method: 'POST', body: JSON.stringify(input) });
  await mockDelay(600);
}
export async function verifyEmail(token: string): Promise<{ verified: boolean }> {
  if (!USE_MOCKS) return apiRequest('/auth/verify-email', { method: 'POST', body: JSON.stringify({ token }) });
  await mockDelay(700); return { verified: token.length > 0 };
}
export async function resendVerification(email: string): Promise<void> {
  if (!USE_MOCKS) return apiRequest('/auth/resend-verification', { method: 'POST', body: JSON.stringify({ email }) });
  await mockDelay(400);
}
