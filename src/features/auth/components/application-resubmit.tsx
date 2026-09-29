"use client";

import { useRouter } from "@/i18n/navigation";

import { JournalistForm } from "./journalist-form";

type Defaults = React.ComponentProps<typeof JournalistForm>["defaults"];

/** Rejected application: edit details (file optional) and send back to review. */
export function ApplicationResubmit({ defaults }: { defaults: Defaults }) {
  const router = useRouter();
  return <JournalistForm mode="resubmit" defaults={defaults} onDone={() => router.refresh()} />;
}
