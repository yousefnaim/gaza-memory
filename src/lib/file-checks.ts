/**
 * Credential-file checks that don't trust the client: content sniffing by
 * magic bytes and display-name sanitizing. Pure, so they're unit tested.
 */

export const CREDENTIAL_MAX_BYTES = 10 * 1024 * 1024;

export const CREDENTIAL_TYPES = ["application/pdf", "image/jpeg", "image/png"] as const;
export type CredentialType = (typeof CREDENTIAL_TYPES)[number];

/** Detects the real type from the first bytes; null when it's none of the allowed ones. */
export function sniffCredentialType(bytes: Uint8Array): CredentialType | null {
  const starts = (sig: number[]) => sig.every((b, i) => bytes[i] === b);
  if (starts([0x25, 0x50, 0x44, 0x46, 0x2d])) return "application/pdf"; // %PDF-
  if (starts([0xff, 0xd8, 0xff])) return "image/jpeg";
  if (starts([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  return null;
}

/**
 * Safe name for display and admin logs: no path, no control or bidi-override
 * characters, bounded length. Storage keys are random and never use this.
 */
export function sanitizeFileName(name: string, maxLength = 120): string {
  const base = name.split(/[\\/]/).pop() ?? "";
  const cleaned = base
    .replace(/[\u0000-\u001f\u007f-\u009f]/g, "")
    .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^\.+/, "");
  if (!cleaned) return "file";
  if (cleaned.length <= maxLength) return cleaned;
  const dot = cleaned.lastIndexOf(".");
  const ext = dot > 0 && cleaned.length - dot <= 10 ? cleaned.slice(dot) : "";
  return cleaned.slice(0, maxLength - ext.length) + ext;
}
