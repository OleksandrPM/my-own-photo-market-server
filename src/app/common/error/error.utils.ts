import { ValidationError } from 'class-validator/types/validation/ValidationError';

export function extractFirstValidationMessage(
  errors: ValidationError[],
): string {
  for (const error of errors) {
    if (error.constraints) {
      const firstMessage = Object.values(error.constraints)[0];
      if (firstMessage) {
        return firstMessage;
      }
    }
    if (error.children && error.children.length > 0) {
      const childMessage = extractFirstValidationMessage(error.children);
      if (childMessage) {
        return childMessage;
      }
    }
  }
  return 'Validation failed';
}
