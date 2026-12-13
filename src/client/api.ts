import type { ErrorCode, FieldName } from '../shared/contact';
import type { FormValues } from './types';

export type SubmitPayload = FormValues & { elapsedMs: number };

export type PostResult =
  | { ok: true }
  | {
      ok: false;
      kind: 'validation' | 'rate_limit' | 'server' | 'network';
      fieldErrors?: Partial<Record<FieldName, ErrorCode>>;
    };

export async function postContact(apiUrl: string, payload: SubmitPayload): Promise<PostResult> {
  try {
    const res = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) return { ok: true };
    if (res.status === 429) return { ok: false, kind: 'rate_limit' };
    if (res.status === 400) {
      const body = (await res.json().catch(() => null)) as {
        fieldErrors?: Partial<Record<FieldName, ErrorCode>>;
      } | null;
      return { ok: false, kind: 'validation', fieldErrors: body?.fieldErrors };
    }
    return { ok: false, kind: 'server' };
  } catch {
    return { ok: false, kind: 'network' };
  }
}