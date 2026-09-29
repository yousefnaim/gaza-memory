"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";

import type { ActionResult } from "@/lib/action-result";

type FormServerAction<T> = (prev: ActionResult<T> | null, formData: FormData) => Promise<ActionResult<T>>;

type Options<T> = {
  onSuccess?: (result: ActionResult<T>) => void;
  /** Toast the success message (default true). */
  toastOnSuccess?: boolean;
  /** Toast errors that aren't tied to a field (default true). */
  toastOnError?: boolean;
};

/**
 * Wires a form to a Server Action returning `ActionResult`.
 *
 * Spread `formProps` on the <form>: before hydration the form still POSTs to
 * the Server Action (progressive enhancement — values never end up in the
 * URL); once hydrated, submission runs in a transition without React's
 * post-action form reset, so fields keep their values when validation fails.
 * Field errors come back per input; other failures surface as a toast.
 */
export function useFormAction<T = undefined>(
  action: FormServerAction<T>,
  { onSuccess, toastOnSuccess = true, toastOnError = true }: Options<T> = {},
) {
  const [result, formAction, pending] = useActionState(action, null);
  const [cleared, setCleared] = useState<ActionResult<T> | null>(null);
  const handled = useRef<ActionResult<T> | null>(null);
  const onSuccessRef = useRef(onSuccess);
  useEffect(() => {
    onSuccessRef.current = onSuccess;
  }, [onSuccess]);

  useEffect(() => {
    if (!result || handled.current === result) return;
    handled.current = result;
    if (result.ok) {
      if (toastOnSuccess && result.message) toast.success(result.message);
      onSuccessRef.current?.(result);
    } else if (toastOnError && (!result.fieldErrors || Object.keys(result.fieldErrors).length === 0)) {
      toast.error(result.message);
    }
  }, [result, toastOnSuccess, toastOnError]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  const visible = result && result !== cleared ? result : null;
  const fieldErrors = visible && !visible.ok ? (visible.fieldErrors ?? {}) : {};
  const errorFor = (name: string) => fieldErrors[name]?.[0];

  return {
    formProps: { action: formAction, onSubmit },
    /** Submit programmatically (e.g. OTP auto-submit). */
    submit: (form: HTMLFormElement) => startTransition(() => formAction(new FormData(form))),
    pending,
    result: visible,
    errorFor,
    /** Hide the current errors (e.g. when the user starts typing again). */
    reset: () => setCleared(result),
  };
}
