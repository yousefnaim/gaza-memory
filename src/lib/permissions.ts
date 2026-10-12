/**
 * Authorization matrix — the single source of truth for what each account
 * type can do. Pure so it can be unit tested; guards in `session.ts` use it.
 *
 * | capability            | guest | witness | journalist PENDING | APPROVED | REJECTED | disabled |
 * | browse public content |   ✓   |    ✓    |         ✓          |    ✓     |    ✓     |  (guest) |
 * | save a testimony      |   –   |    ✓    |         ✓          |    ✓     |    ✓     |    –     |
 * | submit own testimony  |   –   |    ✓    |    ✓ (as witness)  |    ✓     | ✓ (wit.) |    –     |
 * | view own application  |   –   |    –    |         ✓          |    ✓     |    ✓     |    –     |
 * | edit/resubmit app.    |   –   |    –    |         –          |    –     |    ✓     |    –     |
 * | journalist features   |   –   |    –    |         –          |    ✓     |    –     |    –     |
 * | admin review          |   –   |    –    |         –          |    –     |    –     |    –     | (ADMIN only)
 */

export type Role = "WITNESS" | "JOURNALIST" | "ADMIN";
export type JournalistStatus = "PENDING" | "APPROVED" | "REJECTED";

export type Actor = {
  role: Role | null;
  emailVerified: boolean;
  disabledAt: Date | null;
  journalistStatus: JournalistStatus | null;
} | null;

export type Capability =
  | "content:browse"
  | "testimony:submit"
  | "testimony:bookmark"
  | "application:view"
  | "application:resubmit"
  | "journalist:features"
  | "admin:review";

/** A signed-in account that may act: verified email, not disabled, onboarding complete. */
export function isActive(actor: Actor): actor is NonNullable<Actor> & { role: Role } {
  return !!actor && actor.emailVerified && !actor.disabledAt && actor.role !== null;
}

export function can(actor: Actor, capability: Capability): boolean {
  if (capability === "content:browse") return true;
  if (!isActive(actor)) return false;

  const journalist = actor.role === "JOURNALIST";
  switch (capability) {
    case "testimony:submit":
    case "testimony:bookmark":
      return true;
    case "application:view":
      return journalist;
    case "application:resubmit":
      return journalist && actor.journalistStatus === "REJECTED";
    case "journalist:features":
      return journalist && actor.journalistStatus === "APPROVED";
    case "admin:review":
      return actor.role === "ADMIN";
  }
}
