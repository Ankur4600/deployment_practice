import { z } from 'zod';
import type { PagesDict } from '@/i18n/pages';

export const legalIssueKeys = ['criminal-defence', 'bail-matters', 'anticipatory-bail', 'regular-bail', 'criminal-appeals', 'fir-investigation', 'ndps-matters', 'cyber-crime', 'white-collar-crime', 'trial-litigation', 'other'] as const;

export function consultationSchema(v: PagesDict['consult']['v']) {
  return z.object({
    name: z.string().trim().min(2, v.name).max(100),
    phone: z.string().trim().regex(/^(\+91[\s-]?)?[6-9]\d{9}$/, v.phone),
    email: z.string().trim().email(v.email).max(120),
    issue: z.string().min(1, v.issue),
    description: z.string().trim().min(20, v.description).max(1500),
    contactMethod: z.enum(['phone', 'email', 'whatsapp']),
    consent: z.literal(true, { errorMap: () => ({ message: v.consent }) }),
  });
}
export type ConsultationInput = z.infer<ReturnType<typeof consultationSchema>>;
