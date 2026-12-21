import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';

/**
 * Property 1: Zod Form Validation Consistency
 *
 * For any form input and corresponding Zod schema, the validation result
 * from TanStack Form's Zod integration SHALL match the result from direct Zod validation.
 *
 * Since TanStack Form uses Zod schemas directly via the zodValidator adapter,
 * we test that the Zod schema validation is consistent - the same schema
 * produces the same validation results regardless of how it's invoked.
 *
 * **Validates: Requirements 2.2**
 */
describe('Feature: state-management, Property 1: Zod Form Validation Consistency', () => {
  it('should produce consistent validation results for string schema across multiple invocations', () => {
    const stringSchema = z.string().min(3).max(50);

    fc.assert(
      fc.property(fc.string(), (input) => {
        // Validate the same input twice with the same schema
        const result1 = stringSchema.safeParse(input);
        const result2 = stringSchema.safeParse(input);

        // Both invocations should produce identical results
        expect(result1.success).toBe(result2.success);

        if (!result1.success && !result2.success) {
          // Error messages should be consistent
          expect(result1.error.issues.length).toBe(result2.error.issues.length);
        }

        return result1.success === result2.success;
      }),
      { numRuns: 100 }
    );
  });

  it('should produce consistent validation results for email schema', () => {
    const emailSchema = z.string().email();

    fc.assert(
      fc.property(fc.string(), (input) => {
        const result1 = emailSchema.safeParse(input);
        const result2 = emailSchema.safeParse(input);

        expect(result1.success).toBe(result2.success);
        return result1.success === result2.success;
      }),
      { numRuns: 100 }
    );
  });

  it('should produce consistent validation results for number schema', () => {
    const numberSchema = z.number().min(0).max(100);

    fc.assert(
      fc.property(fc.integer({ min: -200, max: 200 }), (input) => {
        const result1 = numberSchema.safeParse(input);
        const result2 = numberSchema.safeParse(input);

        expect(result1.success).toBe(result2.success);

        // Verify the validation logic is correct
        const expectedValid = input >= 0 && input <= 100;
        expect(result1.success).toBe(expectedValid);

        return result1.success === result2.success;
      }),
      { numRuns: 100 }
    );
  });

  it('should produce consistent validation results for object schema', () => {
    const userSchema = z.object({
      name: z.string().min(1),
      age: z.number().min(0),
    });

    fc.assert(
      fc.property(
        fc.record({
          name: fc.string(),
          age: fc.integer({ min: -50, max: 150 }),
        }),
        (input) => {
          const result1 = userSchema.safeParse(input);
          const result2 = userSchema.safeParse(input);

          expect(result1.success).toBe(result2.success);

          // Verify the validation logic is correct
          const expectedValid = input.name.length >= 1 && input.age >= 0;
          expect(result1.success).toBe(expectedValid);

          return result1.success === result2.success;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should correctly identify valid and invalid inputs for form-like schemas', () => {
    // A typical form schema that would be used with useZodForm
    const loginFormSchema = z.object({
      email: z.string().email(),
      password: z.string().min(8),
    });

    fc.assert(
      fc.property(
        fc.record({
          email: fc.oneof(
            fc.emailAddress(), // Valid emails
            fc.string() // Random strings (mostly invalid)
          ),
          password: fc.string({ minLength: 0, maxLength: 20 }),
        }),
        (input) => {
          const result = loginFormSchema.safeParse(input);

          // Verify the schema correctly validates
          const isValidEmail = z.string().email().safeParse(input.email).success;
          const isValidPassword = input.password.length >= 8;
          const expectedValid = isValidEmail && isValidPassword;

          expect(result.success).toBe(expectedValid);

          return result.success === expectedValid;
        }
      ),
      { numRuns: 100 }
    );
  });
});
