import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";

import { uploadSessionHash } from "@/features/auth/flow-cookies";
import { db } from "@/lib/db";
import { CREDENTIAL_MAX_BYTES, CREDENTIAL_TYPES } from "@/lib/file-checks";

const RESERVATION_TTL_MS = 15 * 60 * 1000;

/**
 * Issues a client-upload token for a pathname reserved by
 * `beginCredentialUploadAction`. The token only works for that exact random
 * pathname, from the browser that reserved it, as a private blob of an
 * allowed type and size.
 */
export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody;
  const sessionHash = await uploadSessionHash();

  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        if (!sessionHash || !clientPayload) throw new Error("Not allowed");
        const reservation = await db.credentialUpload.findFirst({
          where: {
            id: clientPayload,
            pathname,
            uploadSessionHash: sessionHash,
            status: "TEMP",
            createdAt: { gt: new Date(Date.now() - RESERVATION_TTL_MS) },
          },
        });
        if (!reservation) throw new Error("Not allowed");
        return {
          allowedContentTypes: [...CREDENTIAL_TYPES],
          maximumSizeInBytes: CREDENTIAL_MAX_BYTES,
          addRandomSuffix: false,
          allowOverwrite: false,
          validUntil: Date.now() + 10 * 60 * 1000,
        };
      },
    });
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Upload not allowed" }, { status: 400 });
  }
}
