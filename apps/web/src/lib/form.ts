import { useForm } from '@tanstack/react-form';
import type { ZodSchema } from 'zod';

export function useZodForm<T>(schema: ZodSchema<T>) {
  return useForm({
    validators: {
      onChange: schema,
    },
  });
}
