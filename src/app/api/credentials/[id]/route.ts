import { openObjectStream } from "@/lib/credential-storage";
import { db } from "@/lib/db";
import { getViewer } from "@/lib/session";

/**
 * Streams a private credential file to its owner (and, later, to admins).
 * Always a download, never sniffed or cached.
 */
export async function GET(_request: Request, ctx: RouteContext<"/api/credentials/[id]">) {
  const { id } = await ctx.params;
  const viewer = await getViewer();
  if (!viewer) return new Response("Unauthorized", { status: 401 });

  const upload = await db.credentialUpload.findUnique({ where: { id } });
  const allowed = upload?.status === "ATTACHED" && (upload.userId === viewer.id || viewer.role === "ADMIN");
  // Same answer for "missing" and "not yours", so ids can't be probed.
  if (!upload || !allowed) return new Response("Not found", { status: 404 });

  const stream = await openObjectStream(upload.pathname);
  if (!stream) return new Response("Not found", { status: 404 });

  const filename = encodeURIComponent(upload.displayName);
  return new Response(stream, {
    headers: {
      "Content-Type": upload.contentType,
      "Content-Disposition": `attachment; filename*=UTF-8''${filename}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
