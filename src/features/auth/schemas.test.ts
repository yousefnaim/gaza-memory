import { describe, expect, it } from "vitest";

import {
  onboardingJournalistSchema,
  registerJournalistSchema,
  registerWitnessSchema,
  resetPasswordSchema,
  signInSchema,
  verifyEmailSchema,
} from "./schemas";

const firstMessage = (result: { success: boolean; error?: { issues: { message: string; path: PropertyKey[] }[] } }) =>
  result.error?.issues.map((i) => `${String(i.path[0])}:${i.message}`);

describe("auth schemas", () => {
  it("normalizes email (trim + lowercase)", () => {
    const result = signInSchema.parse({ email: "  Um.Khaled@Example.COM ", password: "x" });
    expect(result.email).toBe("um.khaled@example.com");
  });

  it("rejects invalid emails with the i18n key", () => {
    const result = signInSchema.safeParse({ email: "not-an-email", password: "x" });
    expect(firstMessage(result)).toContain("email:emailInvalid");
  });

  it("enforces password strength on sign-up", () => {
    const base = { name: "أم خالد", email: "a@b.co", terms: "on" };
    expect(firstMessage(registerWitnessSchema.safeParse({ ...base, password: "short1" }))).toContain(
      "password:passwordShort",
    );
    expect(firstMessage(registerWitnessSchema.safeParse({ ...base, password: "onlyletters" }))).toContain(
      "password:passwordWeak",
    );
    expect(firstMessage(registerWitnessSchema.safeParse({ ...base, password: "12345678" }))).toContain(
      "password:passwordWeak",
    );
    expect(registerWitnessSchema.safeParse({ ...base, password: "كلمةسر123" }).success).toBe(true);
  });

  it("requires accepting the terms", () => {
    const result = registerWitnessSchema.safeParse({ name: "Ahmad", email: "a@b.co", password: "abcd1234" });
    expect(firstMessage(result)).toContain("terms:termsRequired");
  });

  it("never accepts a role from input", () => {
    const parsed = registerWitnessSchema.parse({
      name: "Ahmad",
      email: "a@b.co",
      password: "abcd1234",
      terms: "on",
      role: "ADMIN",
    } as never);
    expect(parsed).not.toHaveProperty("role");
  });

  it("validates the OTP as exactly six digits", () => {
    expect(verifyEmailSchema.safeParse({ email: "a@b.co", otp: "123456" }).success).toBe(true);
    expect(verifyEmailSchema.safeParse({ email: "a@b.co", otp: "12345" }).success).toBe(false);
    expect(verifyEmailSchema.safeParse({ email: "a@b.co", otp: "12a456" }).success).toBe(false);
    expect(verifyEmailSchema.safeParse({ email: "a@b.co", otp: "١٢٣٤٥٦" }).success).toBe(false);
  });

  it("checks password confirmation", () => {
    const result = resetPasswordSchema.safeParse({ password: "abcd1234", confirmPassword: "abcd12345" });
    expect(firstMessage(result)).toContain("confirmPassword:passwordMismatch");
  });

  it("normalizes phone numbers and bounds their length", () => {
    const base = {
      name: "Ahmad",
      affiliation: "FREELANCE",
      specialty: "FIELD_REPORTER",
      uploadId: "u1",
      terms: "on",
    };
    expect(onboardingJournalistSchema.parse({ ...base, phone: "+970 59 000-0000" }).phone).toBe("+970590000000");
    expect(onboardingJournalistSchema.safeParse({ ...base, phone: "123" }).success).toBe(false);
    expect(onboardingJournalistSchema.safeParse({ ...base, phone: "call me" }).success).toBe(false);
  });

  it("restricts journalist enums and requires the credential", () => {
    const result = registerJournalistSchema.safeParse({
      name: "Ahmad",
      email: "a@b.co",
      password: "abcd1234",
      phone: "+970590000000",
      affiliation: "TV",
      specialty: "FIELD_REPORTER",
      terms: "on",
    });
    const messages = firstMessage(result);
    expect(messages).toContain("affiliation:affiliationRequired");
    expect(messages).toContain("uploadId:credentialRequired");
  });
});
