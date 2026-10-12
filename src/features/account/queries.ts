import "server-only";

import { db } from "@/lib/db";

/** The signed-in user's profile, privacy switches and counters. */
export async function getAccount(userId: string) {
  const [user, savedCount] = await Promise.all([
    db.user.findUniqueOrThrow({
      where: { id: userId },
      select: {
        name: true,
        email: true,
        createdAt: true,
        phone: true,
        location: true,
        bio: true,
        showName: true,
        profileVisible: true,
        allowContact: true,
        deletionRequestedAt: true,
      },
    }),
    db.bookmark.count({ where: { userId } }),
  ]);
  return { ...user, savedCount };
}
