import { changeEmail } from "./changeEmail";
import { userRepository } from "./userRepository";
import { RegistrationError } from "../registration/errors";
import { registerUser } from "../registration/registerUser";

// Seed users: 1 is john@example.com (John_Doe), 2 is olena@example.com (olena_m).
let updateEmail: jest.SpyInstance;

beforeEach(() => {
  userRepository.reset();
  updateEmail = jest.spyOn(userRepository, "updateEmail");
});

afterEach(() => {
  jest.restoreAllMocks();
});

// Every rejected change must keep John's old email and write nothing.
function expectRejected(newEmail: string): RegistrationError {
  let error: unknown;
  try {
    changeEmail(1, newEmail);
  } catch (e) {
    error = e;
  }
  expect(error).toBeInstanceOf(RegistrationError);
  expect(userRepository.findById(1)?.email).toBe("john@example.com");
  expect(updateEmail).not.toHaveBeenCalled();
  return error as RegistrationError;
}

describe("changeEmail", () => {
  it("saves a valid email trimmed and in lowercase, and changes nothing else", () => {
    const expected = { id: 1, email: "john.new@example.com", username: "John_Doe" };

    expect(changeEmail(1, "  John.New@Example.com  ")).toEqual(expected);
    expect(userRepository.findById(1)).toEqual(expected);
    expect(updateEmail).toHaveBeenCalledTimes(1);
  });

  it.each(["not-an-email", "", "   "])("rejects invalid email %j", (newEmail) => {
    const err = expectRejected(newEmail);

    expect(err.code).toBe("INVALID_INPUT");
    expect(err.fields).toEqual({ email: ["must be a valid email"] });
  });

  it("rejects an email that belongs to another user", () => {
    expect(expectRejected("Olena@Example.com").code).toBe("EMAIL_TAKEN");
  });

  it.each(["john@example.com", "JOHN@Example.com", "  john@example.com  "])(
    "writes nothing when the new email %j is the same as the current one",
    (newEmail) => {
      expect(changeEmail(1, newEmail).email).toBe("john@example.com");
      expect(userRepository.findById(1)?.email).toBe("john@example.com");
      expect(updateEmail).not.toHaveBeenCalled();
    },
  );

  it("throws a plain error for an unknown user id", () => {
    expect(() => changeEmail(999, "new@example.com")).toThrow("User 999 not found");
    expect(updateEmail).not.toHaveBeenCalled();
  });

  it("frees the old email for a new registration", () => {
    changeEmail(1, "john.new@example.com");
    expect(userRepository.findByEmail("john@example.com")).toBeUndefined();

    const input = { email: "john@example.com", username: "new_john", password: "s3cret-pass" };
    expect(registerUser(input)).toMatchObject({ id: 3, email: "john@example.com" });
  });

  it("does not touch other users", () => {
    const olena = { id: 2, email: "olena@example.com", username: "olena_m" };
    changeEmail(1, "john.new@example.com");
    expect(userRepository.findById(2)).toEqual(olena);
  });
});
