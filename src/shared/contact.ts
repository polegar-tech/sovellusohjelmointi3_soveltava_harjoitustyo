import { z } from 'zod';

export const EVENT_TYPES = ['corporate', 'private', 'festival', 'school', 'other'] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export const FIELD_NAMES = [
  'name', 'email', 'phone', 'eventType', 'eventDate',
  'location', 'audience', 'message', 'consent',
] as const;
export type FieldName = (typeof FIELD_NAMES)[number];

const ERROR_CODES = [
  'required', 'email', 'tooLong', 'tooShort', 'phone', 'date', 'number', 'consent',
] as const;
export type ErrorCode = (typeof ERROR_CODES)[number];

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'required').max(100, 'tooLong'),
  email: z.string().trim().min(1, 'required').email('email').max(200, 'tooLong'),
  phone: z.string().trim().max(40, 'tooLong').regex(/^[+\d\s()-]*$/, 'phone'),
  eventType: z.enum(EVENT_TYPES, { errorMap: () => ({ message: 'required' }) }),
  eventDate: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/, 'date'),
  location: z.string().trim().min(2, 'required').max(120, 'tooLong'),
  audience: z.string().trim().regex(/^\d{0,6}$/, 'number'),
  message: z.string().trim().min(10, 'tooShort').max(4000, 'tooLong'),
  consent: z.literal(true, { errorMap: () => ({ message: 'consent' }) }),
});

export type ContactInput = z.infer<typeof contactSchema>;

/** First error code per field. */
export function toFieldErrors(error: z.ZodError): Partial<Record<FieldName, ErrorCode>> {
  const out: Partial<Record<FieldName, ErrorCode>> = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as FieldName | undefined;
    if (!key || out[key]) continue;
    out[key] = (ERROR_CODES as readonly string[]).includes(issue.message)
      ? (issue.message as ErrorCode)
      : 'required';
  }
  return out;
}