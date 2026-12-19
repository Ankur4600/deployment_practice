import { z } from 'zod';

export interface AuthMsgs { email: string; password: string; name: string; match: string; consent: string }
const pw = (m: AuthMsgs) => z.string().min(8, m.password).max(128).regex(/[A-Za-z]/, m.password).regex(/\d/, m.password);

export const loginSchema = (m: AuthMsgs) => z.object({ email: z.string().trim().email(m.email), password: z.string().min(1, m.password) });
export const registerSchema = (m: AuthMsgs) => z.object({
  name: z.string().trim().min(2, m.name).max(100), email: z.string().trim().email(m.email),
  password: pw(m), confirm: z.string(), consent: z.literal(true, { errorMap: () => ({ message: m.consent }) }),
}).refine((d) => d.password === d.confirm, { path: ['confirm'], message: m.match });
export const forgotSchema = (m: AuthMsgs) => z.object({ email: z.string().trim().email(m.email) });
export const resetSchema = (m: AuthMsgs) => z.object({ password: pw(m), confirm: z.string() }).refine((d) => d.password === d.confirm, { path: ['confirm'], message: m.match });
