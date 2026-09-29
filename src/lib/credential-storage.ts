import "server-only";

import { randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdir, open, rm, stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { BlobNotFoundError, del, get, head } from "@vercel/blob";

import { serverEnv } from "@/lib/env";

/**
 * Private storage for journalist credential files.
 *
 * - `blob`: Vercel Blob with `access: "private"` (production). Objects are
 *   only readable with the store token — never through a public URL.
 * - `local`: a git-ignored folder outside `public/`, for development and
 *   tests when no Blob token is configured. Never used in production.
 *
 * Either way files are only served through the authorized route
 * `api/credentials/[id]`.
 */
export type StorageDriver = "blob" | "local";

const LOCAL_ROOT = path.join(process.cwd(), ".private-uploads");

export function storageDriver(): StorageDriver | null {
  if (serverEnv().BLOB_READ_WRITE_TOKEN) return "blob";
  return process.env.NODE_ENV === "production" ? null : "local";
}

export function newCredentialPathname() {
  return `credentials/${randomUUID()}`;
}

function localPath(pathname: string) {
  const resolved = path.resolve(LOCAL_ROOT, pathname);
  if (!resolved.startsWith(LOCAL_ROOT + path.sep)) throw new Error("Invalid pathname");
  return resolved;
}

export async function writeLocal(pathname: string, body: ReadableStream<Uint8Array>, maxBytes: number) {
  const file = localPath(pathname);
  await mkdir(path.dirname(file), { recursive: true });
  const handle = await open(file, "wx"); // never overwrite
  let written = 0;
  try {
    const reader = body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      written += value.byteLength;
      if (written > maxBytes) throw new Error("File too large");
      await handle.write(value);
    }
  } catch (error) {
    await handle.close();
    await rm(file, { force: true });
    throw error;
  }
  await handle.close();
  return written;
}

/** Size of the stored object, or null when it doesn't exist. */
export async function objectSize(pathname: string): Promise<number | null> {
  if (storageDriver() === "blob") {
    try {
      return (await head(pathname)).size;
    } catch (error) {
      if (error instanceof BlobNotFoundError) return null;
      throw error;
    }
  }
  try {
    return (await stat(localPath(pathname))).size;
  } catch {
    return null;
  }
}

/** First `n` bytes, used to sniff the real file type. */
export async function readPrefix(pathname: string, n = 16): Promise<Uint8Array | null> {
  if (storageDriver() === "blob") {
    const result = await get(pathname, { access: "private", useCache: false });
    if (!result || result.statusCode !== 200) return null;
    const reader = result.stream.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    while (total < n) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      total += value.byteLength;
    }
    await reader.cancel();
    const out = new Uint8Array(Math.min(total, n));
    let offset = 0;
    for (const chunk of chunks) {
      const slice = chunk.subarray(0, out.length - offset);
      out.set(slice, offset);
      offset += slice.length;
      if (offset >= out.length) break;
    }
    return out;
  }
  try {
    const handle = await open(localPath(pathname), "r");
    const buffer = Buffer.alloc(n);
    const { bytesRead } = await handle.read(buffer, 0, n, 0);
    await handle.close();
    return new Uint8Array(buffer.subarray(0, bytesRead));
  } catch {
    return null;
  }
}

export async function openObjectStream(pathname: string): Promise<ReadableStream<Uint8Array> | null> {
  if (storageDriver() === "blob") {
    const result = await get(pathname, { access: "private" });
    return result?.statusCode === 200 ? result.stream : null;
  }
  try {
    await stat(localPath(pathname));
    return Readable.toWeb(createReadStream(localPath(pathname))) as ReadableStream<Uint8Array>;
  } catch {
    return null;
  }
}

/** Idempotent: deleting a missing object counts as success. Throws on real failures. */
export async function deleteObjects(pathnames: string[]) {
  if (pathnames.length === 0) return;
  if (storageDriver() === "blob") {
    await del(pathnames);
    return;
  }
  await Promise.all(pathnames.map((p) => rm(localPath(p), { force: true })));
}
