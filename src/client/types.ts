import type { EventType, FieldName } from '../shared/contact';

export interface FormValues {
  name: string;
  email: string;
  phone: string;
  eventType: EventType | '';
  eventDate: string;
  location: string;
  audience: string;
  message: string;
  consent: boolean;
  website: string; // honeypot
}

export type BoundField = Exclude<FieldName, 'consent'>;
export type Status = 'idle' | 'submitting' | 'success' | 'error';