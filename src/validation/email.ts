import { EMAIL_PATTERN } from "./patterns";
import { matches, validate } from "./rules";

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

// Expects an email already passed through normalizeEmail(). Returns an empty list if it is valid.
export function validateEmail(email: string): string[] {
  return validate(email, [matches(EMAIL_PATTERN, "must be a valid email")]);
}
