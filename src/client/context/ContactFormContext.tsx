import {
  createContext, useCallback, useContext, useMemo, useReducer, useRef,
  type ChangeEvent, type ReactNode,
} from 'react';
import {
  FIELD_NAMES, contactSchema, toFieldErrors,
  type ErrorCode, type FieldName,
} from '../../shared/contact';
import { postContact } from '../api';
import { dictionaries, type Dict, type Lang } from '../i18n';
import type { BoundField, FormValues, Status } from '../types';

type FieldErrors = Partial<Record<FieldName, ErrorCode>>;

interface State {
  values: FormValues;
  touched: Partial<Record<FieldName, boolean>>;
  submitAttempted: boolean;
  serverErrors: FieldErrors;
  status: Status;
  formError: string | null;
}

type Action =
  | { [K in keyof FormValues]: { type: 'set'; field: K; value: FormValues[K] } }[keyof FormValues]
  | { type: 'blur'; field: FieldName }
  | { type: 'attempt' }
  | { type: 'start' }
  | { type: 'success' }
  | { type: 'fail'; message: string; fieldErrors?: FieldErrors }
  | { type: 'reset' };

const emptyValues: FormValues = {
  name: '', email: '', phone: '', eventType: '', eventDate: '',
  location: '', audience: '', message: '', consent: false, website: '',
};

const initialState: State = {
  values: emptyValues,
  touched: {},
  submitAttempted: false,
  serverErrors: {},
  status: 'idle',
  formError: null,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'set': {
      const { [action.field as FieldName]: _cleared, ...serverErrors } = state.serverErrors;
      return {
        ...state,
        values: { ...state.values, [action.field]: action.value } as FormValues,
        serverErrors,
        formError: null,
      };
    }
    case 'blur':
      return { ...state, touched: { ...state.touched, [action.field]: true } };
    case 'attempt':
      return { ...state, submitAttempted: true };
    case 'start':
      return { ...state, status: 'submitting', formError: null };
    case 'success':
      return { ...state, status: 'success' };
    case 'fail':
      return { ...state, status: 'error', formError: action.message, serverErrors: action.fieldErrors ?? {} };
    case 'reset':
      return initialState;
  }
}

interface ContactFormContextValue {
  values: FormValues;
  errors: FieldErrors;
  status: Status;
  formError: string | null;
  lang: Lang;
  t: Dict;
  privacyUrl?: string;
  setField: <K extends keyof FormValues>(field: K, value: FormValues[K]) => void;
  bind: (field: BoundField) => {
    value: string;
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
    onBlur: () => void;
  };
  blur: (field: FieldName) => void;
  submit: () => Promise<void>;
  reset: () => void;
}

const ContactFormContext = createContext<ContactFormContextValue | null>(null);

interface ProviderProps {
  apiUrl: string;
  lang?: Lang;
  privacyUrl?: string;
  children: ReactNode;
}

export function ContactFormProvider({ apiUrl, lang = 'fi', privacyUrl, children }: ProviderProps) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const startedAt = useRef(Date.now());
  const t = dictionaries[lang];

  const clientErrors = useMemo<FieldErrors>(() => {
    const result = contactSchema.safeParse(state.values);
    return result.success ? {} : toFieldErrors(result.error);
  }, [state.values]);

  // Show an error once the field was left, or after the first submit attempt.
  const errors = useMemo<FieldErrors>(() => {
    const merged = { ...clientErrors, ...state.serverErrors };
    const visible: FieldErrors = {};
    for (const field of FIELD_NAMES) {
      const code = merged[field];
      if (code && (state.submitAttempted || state.touched[field])) visible[field] = code;
    }
    return visible;
  }, [clientErrors, state.serverErrors, state.submitAttempted, state.touched]);

  const setField = useCallback<ContactFormContextValue['setField']>(
    (field, value) => dispatch({ type: 'set', field, value } as Action),
    [],
  );
  const blur = useCallback((field: FieldName) => dispatch({ type: 'blur', field }), []);

  const bind = useCallback<ContactFormContextValue['bind']>(
    (field) => ({
      value: state.values[field],
      onChange: (e) => setField(field, e.target.value as FormValues[typeof field]),
      onBlur: () => blur(field),
    }),
    [state.values, setField, blur],
  );

  const focusField = (field: FieldName | undefined) =>
    field && document.getElementById(`kk-${field}`)?.focus();

  const submit = useCallback(async () => {
    if (state.status === 'submitting') return;
    dispatch({ type: 'attempt' });

    const firstInvalid = FIELD_NAMES.find((f) => clientErrors[f]);
    if (firstInvalid) {
      focusField(firstInvalid);
      return;
    }

    dispatch({ type: 'start' });
    const result = await postContact(apiUrl, {
      ...state.values,
      elapsedMs: Date.now() - startedAt.current,
    });

    if (result.ok) {
      dispatch({ type: 'success' });
      return;
    }
    dispatch({ type: 'fail', message: t.formErrors[result.kind], fieldErrors: result.fieldErrors });
    focusField(FIELD_NAMES.find((f) => result.fieldErrors?.[f]));
  }, [apiUrl, clientErrors, state.status, state.values, t]);

  const reset = useCallback(() => {
    startedAt.current = Date.now();
    dispatch({ type: 'reset' });
  }, []);

  const value = useMemo<ContactFormContextValue>(
    () => ({
      values: state.values, errors, status: state.status, formError: state.formError,
      lang, t, privacyUrl, setField, bind, blur, submit, reset,
    }),
    [state.values, errors, state.status, state.formError, lang, t, privacyUrl, setField, bind, blur, submit, reset],
  );

  return <ContactFormContext.Provider value={value}>{children}</ContactFormContext.Provider>;
}

export function useContactForm(): ContactFormContextValue {
  const ctx = useContext(ContactFormContext);
  if (!ctx) throw new Error('useContactForm must be used inside <ContactFormProvider>');
  return ctx;
}