import type { ReactNode } from 'react';

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
}

export function FormField({ id, label, required, hint, children }: FormFieldProps) {
  return <div className="personnel-field">
    <label htmlFor={id}>{label}{required && <span aria-hidden="true"> *</span>}</label>
    {children}
    {hint && <small id={`${id}-hint`}>{hint}</small>}
  </div>;
}