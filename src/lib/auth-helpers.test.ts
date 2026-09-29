import { describe, expect, it } from "vitest";

import { sanitizeFileName, sniffCredentialType } from "./file-checks";
import { can, type Actor } from "./permissions";
import { LIMITS, ruleKey } from "./rate-limit-rules";
import { safeNext } from "./safe-next";

describe("safeNext", () => {
  it("keeps same-origin relative paths", () => {
    expect(safeNext("/share")).toBe("/share");
    expect(safeNext("/testimonies?page=2#top")).toBe("/testimonies?page=2#top");
  });

  it("strips the locale prefix", () => {
    expect(safeNext("/ar/share")).toBe("/share");
    expect(safeNext("/en")).toBe("/");
  });

  it.each(["https://evil.com", "//evil.com", "/\\evil.com", "javascript:alert(1)", "/a\nb", "evil.com", "", 42])(
    "rejects %s",
    (value) => {
      expect(safeNext(value)).toBe("/");
    },
  );

  it("uses the given fallback", () => {
    expect(safeNext("//evil.com", "")).toBe("");
  });
});

describe("file checks", () => {
  it("sniffs real types by magic bytes", () => {
    expect(sniffCredentialType(new TextEncoder().encode("%PDF-1.7 ..."))).toBe("application/pdf");
    expect(sniffCredentialType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
    expect(sniffCredentialType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe("image/png");
    expect(sniffCredentialType(new TextEncoder().encode("<svg onload=alert(1)>"))).toBeNull();
    expect(sniffCredentialType(new TextEncoder().encode("MZ executable"))).toBeNull();
  });

  it("sanitizes display names", () => {
    expect(sanitizeFileName("../../etc/passwd")).toBe("passwd");
    expect(sanitizeFileName("C:\\Users\\me\\press card.pdf")).toBe("press card.pdf");
    expect(sanitizeFileName("invoice\u202egpj.exe")).toBe("invoicegpj.exe");
    expect(sanitizeFileName("a\u0000b\u0007c.png")).toBe("abc.png");
    expect(sanitizeFileName("...")).toBe("file");
    const long = sanitizeFileName(`${"x".repeat(300)}.pdf`);
    expect(long.length).toBe(120);
    expect(long.endsWith(".pdf")).toBe(true);
  });
});

describe("permissions matrix", () => {
  const actor = (overrides: Partial<NonNullable<Actor>>): Actor => ({
    role: "WITNESS",
    emailVerified: true,
    disabledAt: null,
    journalistStatus: null,
    ...overrides,
  });

  it("lets guests browse only", () => {
    expect(can(null, "content:browse")).toBe(true);
    expect(can(null, "testimony:submit")).toBe(false);
  });

  it("witness submits testimonies but has no journalist access", () => {
    const w = actor({});
    expect(can(w, "testimony:submit")).toBe(true);
    expect(can(w, "application:view")).toBe(false);
    expect(can(w, "journalist:features")).toBe(false);
  });

  it.each([
    ["PENDING", { view: true, resubmit: false, features: false }],
    ["APPROVED", { view: true, resubmit: false, features: true }],
    ["REJECTED", { view: true, resubmit: true, features: false }],
  ] as const)("journalist %s", (status, expected) => {
    const j = actor({ role: "JOURNALIST", journalistStatus: status });
    expect(can(j, "testimony:submit")).toBe(true);
    expect(can(j, "application:view")).toBe(expected.view);
    expect(can(j, "application:resubmit")).toBe(expected.resubmit);
    expect(can(j, "journalist:features")).toBe(expected.features);
    expect(can(j, "admin:review")).toBe(false);
  });

  it("blocks unverified, disabled and not-onboarded accounts", () => {
    expect(can(actor({ emailVerified: false }), "testimony:submit")).toBe(false);
    expect(can(actor({ disabledAt: new Date() }), "testimony:submit")).toBe(false);
    expect(can(actor({ role: null }), "testimony:submit")).toBe(false);
    expect(
      can(actor({ role: "JOURNALIST", journalistStatus: "APPROVED", disabledAt: new Date() }), "journalist:features"),
    ).toBe(false);
  });

  it("only admins review", () => {
    expect(can(actor({ role: "ADMIN" }), "admin:review")).toBe(true);
  });
});

describe("rate-limit keys", () => {
  it("builds one key per scope and skips missing subjects", () => {
    const [ipEmail, ip, email] = LIMITS.signIn;
    const subject = { ip: "1.2.3.4", email: " A@B.co " };
    expect(ruleKey("signIn", ipEmail, subject)).toBe("signIn:ipEmail:600:1.2.3.4|a@b.co");
    expect(ruleKey("signIn", ip, subject)).toBe("signIn:ip:600:1.2.3.4");
    expect(ruleKey("signIn", email, subject)).toBe("signIn:email:3600:a@b.co");
    expect(ruleKey("signIn", ipEmail, { email: "a@b.co" })).toBeNull();
  });

  it("separates windows and OTP purposes", () => {
    const [cooldown, hourly] = LIMITS.sendOtp;
    const s = { email: "a@b.co" };
    expect(ruleKey("sendOtp:email-verification", cooldown, s)).not.toBe(
      ruleKey("sendOtp:email-verification", hourly, s),
    );
    expect(ruleKey("sendOtp:email-verification", cooldown, s)).not.toBe(
      ruleKey("sendOtp:forget-password", cooldown, s),
    );
  });
});
