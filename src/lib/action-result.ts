/**
 * Uniform return type for Server Actions consumed by client forms.
 * `fieldErrors` keys match the form field names; messages are already translated.
 * `data` may accompany a failure too (e.g. `retryAfterSec` when rate-limited).
 */
export type ActionResult<T = undefined> =
  | { ok: true; message?: string; data?: T }
  | { ok: false; message: string; fieldErrors?: Record<string, string[] | undefined>; data?: T };

export function actionError(message: string, fieldErrors?: Record<string, string[] | undefined>): ActionResult<never> {
  return { ok: false, message, fieldErrors };
}
