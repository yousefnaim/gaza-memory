import { NextResponse } from "next/server";

import { uploadSessionHash } from "@/features/auth/flow-cookies";
import { storageDriver, writeLocal } from "@/lib/credential-storage";
import { db } from "@/lib/db";
import { CREDENTIAL_MAX_BYTES } from "@/lib/file-checks";

/**
 * Development-only stand-in for Vercel Blob client uploads: streams the file
 * into the git-ignored private folder. Disabled whenever a Blob token is set
 * and always in production.
 */
export async function PUT(request: Request) {
  if (storageDriver() !== "local") return NextResponse.json({ error: "Not found" }, { status: 404 });

  const id = new URL(request.url).searchParams.get("id");
  const sessionHash = await uploadSessionHash();
  if (!id || !sessionHash || !request.body) return NextResponse.json({ error: "Bad request" }, { status: 400 });

  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > CREDENTIAL_MAX_BYTES) return NextResponse.json({ error: "Too large" }, { status: 413 });

  const reservation = await db.credentialUpload.findFirst({
    where: {
      id,
      uploadSessionHash: sessionHash,
      status: "TEMP",
      createdAt: { gt: new Date(Date.now() - 15 * 60 * 1000) },
    },
  });
  if (!reservation) return NextResponse.json({ error: "Not allowed" }, { status: 403 });

  try {
    await writeLocal(reservation.pathname, request.body, CREDENTIAL_MAX_BYTES);
  } catch {
    return NextResponse.json({ error: "Upload failed" }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
