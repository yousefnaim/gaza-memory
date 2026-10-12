import { z } from "zod";

/** Editable profile fields. Error messages are keys of `account.profile.errors`. */
export const profileSchema = z.object({
  name: z.string().trim().min(1, "nameRequired").max(80, "nameLong"),
  phone: z
    .string()
    .trim()
    .max(30, "phone")
    .regex(/^[+\d\s()-]*$/, "phone")
    .transform((value) => value || null),
  location: z
    .string()
    .trim()
    .max(120, "long")
    .transform((value) => value || null),
  bio: z
    .string()
    .trim()
    .max(500, "long")
    .transform((value) => value || null),
});
export type ProfileInput = z.input<typeof profileSchema>;

export const PRIVACY_SWITCHES = ["showName", "profileVisible", "allowContact"] as const;
export type PrivacySwitch = (typeof PRIVACY_SWITCHES)[number];
export const privacySwitchSchema = z.object({
  key: z.enum(PRIVACY_SWITCHES),
  value: z.boolean(),
});
