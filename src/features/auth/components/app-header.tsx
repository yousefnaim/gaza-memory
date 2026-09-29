import { SiteHeader } from "@/components/layout/site-header";
import { getViewer } from "@/lib/session";

import { signOutAction } from "../actions";

/** Site header wired to the current session. */
export async function AppHeader({ className }: { className?: string }) {
  const viewer = await getViewer();
  return (
    <SiteHeader
      className={className}
      viewer={viewer ? { name: viewer.name, isJournalist: viewer.role === "JOURNALIST" } : null}
      signOutAction={signOutAction}
    />
  );
}
