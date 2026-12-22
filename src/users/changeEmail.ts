import { RegistrationError } from "../registration/errors";
import { normalizeEmail, validateEmail } from "../validation/email";
import { userRepository, User } from "./userRepository";

export function changeEmail(userId: number, newEmail: string): User {
  const user = userRepository.findById(userId);
  // A caller bug, not bad user input, so it is not a RegistrationError.
  if (!user) throw new Error(`User ${userId} not found`);

  const email = normalizeEmail(newEmail);
  const emailErrors = validateEmail(email);
  if (emailErrors.length) throw new RegistrationError("INVALID_INPUT", { email: emailErrors });

  // Must come before the EMAIL_TAKEN check: findByEmail would find this same user.
  if (email === user.email) return user;
  if (userRepository.findByEmail(email)) throw new RegistrationError("EMAIL_TAKEN");

  return userRepository.updateEmail(userId, email);
}
