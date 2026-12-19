import { apiRequest, mockDelay, USE_MOCKS } from '@/lib/api-client';
import type { ConsultationInput } from '@/lib/schemas';

export interface ConsultationResponse { id: string; status: 'RECEIVED' }

/** POST /api/v1/consultation-requests. Form contents are never kept in browser storage. */
export async function submitConsultation(input: ConsultationInput): Promise<ConsultationResponse> {
  if (!USE_MOCKS) return apiRequest('/consultation-requests', { method: 'POST', body: JSON.stringify(input) });
  await mockDelay(900);
  return { id: `mock-${Date.now()}`, status: 'RECEIVED' };
}
