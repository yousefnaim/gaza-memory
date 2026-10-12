import { db } from "@/lib/db";
import { getViewer } from "@/lib/session";

/** `GET /api/account/export` — the signed-in user's own data as a JSON download. */
export async function GET() {
  const viewer = await getViewer();
  if (!viewer) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const [user, bookmarks] = await Promise.all([
    db.user.findUniqueOrThrow({
      where: { id: viewer.id },
      select: {
        name: true,
        email: true,
        role: true,
        createdAt: true,
        phone: true,
        location: true,
        bio: true,
        showName: true,
        profileVisible: true,
        allowContact: true,
        termsAcceptedAt: true,
        termsVersion: true,
      },
    }),
    db.bookmark.findMany({
      where: { userId: viewer.id },
      select: { createdAt: true, testimony: { select: { id: true, title: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return new Response(
    JSON.stringify({ exportedAt: new Date().toISOString(), profile: user, saved: bookmarks }, null, 2),
    {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": 'attachment; filename="gaza-memory-my-data.json"',
        "Cache-Control": "no-store",
      },
    },
  );
}
