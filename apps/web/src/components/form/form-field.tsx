'use client';

import { cn } from '@/lib/utils';
import { Input } from './input';

interface FieldState {
  value: string | undefined;
  meta: {
    errors: string[];
  };
}

interface FieldApi {
  name: string;
  state: FieldState;
  handleChange: (value: string) => void;
  handleBlur: () => void;
}

interface FormFieldProps {
  field: FieldApi;
  label: string;
  type?: string;
  placeholder?: string;
}

export function FormField({ field, label, type = 'text', placeholder }: FormFieldProps) {
  return (
    <div className="space-y-2">
      <label htmlFor={field.name} className="text-sm font-medium">
        {label}
      </label>
      <Input
        id={field.name}
        name={field.name}
        type={type}
        placeholder={placeholder}
        value={field.state.value ?? ''}
        onChange={(e) => field.handleChange(e.target.value)}
        onBlur={field.handleBlur}
        className={cn(field.state.meta.errors.length > 0 && 'border-destructive')}
      />
      {field.state.meta.errors.length > 0 && (
        <p className="text-sm text-destructive">{field.state.meta.errors.join(', ')}</p>
      )}
    </div>
  );
}
