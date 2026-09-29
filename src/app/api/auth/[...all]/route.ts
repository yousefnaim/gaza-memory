import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@/lib/auth";

/**
 * Better Auth HTTP endpoints. Only the OAuth callback, session and sign-out
 * are live — credential flows are Server Actions (see `disabledPaths`).
 */
export const { GET, POST } = toNextJsHandler(auth);
