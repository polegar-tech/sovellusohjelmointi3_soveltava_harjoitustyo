import type { ReactNode } from 'react';
import type { FieldName } from '../../shared/contact';
import { useContactForm } from '../context/ContactFormContext';

export interface ControlProps {
  id: string;
  'aria-invalid'?: true;
  'aria-describedby'?: string;
}

interface FieldProps {
  name: FieldName;
  label: string;
  optional?: boolean;
  wide?: boolean;
  children: (control: ControlProps) => ReactNode;
}

export function Field({ name, label, optional, wide, children }: FieldProps) {
  const { errors, t } = useContactForm();
  const error = errors[name];
  const id = `kk-${name}`;
  const errorId = `${id}-error`;

  return (
    <div className={`kk-field${wide ? ' kk-wide' : ''}${error ? ' kk-has-error' : ''}`}>
      <label htmlFor={id}>
        {label}
        {optional && <span className="kk-optional"> {t.optional}</span>}
      </label>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error ? errorId : undefined,
      })}
      {error && (
        <p id={errorId} className="kk-error" role="alert">
          {t.errors[error]}
        </p>
      )}
    </div>
  );
}