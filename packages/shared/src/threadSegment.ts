// @effect-diagnostics nodeBuiltinImport:off
import * as NodeCrypto from "node:crypto";

/**
 * Server and desktop both name thread files with these segments, and a deleted thread's purge
 * finds its files by them, so they must not drift.
 */
const THREAD_SEGMENT_MAX_CHARS = 80;
export const PENDING_THREAD_SEGMENT = "pending";
const GLOBAL_THREAD_SEGMENT = "_global";

export function toSafeThreadAttachmentSegment(threadId: string): string | null {
  const segment = threadId
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/gi, "-")
    .replace(/-+/g, "-")
    .replace(/^[-_]+|[-_]+$/g, "")
    .slice(0, THREAD_SEGMENT_MAX_CHARS)
    .replace(/[-_]+$/g, "");
  if (segment.length === 0) {
    return null;
  }
  return segment === PENDING_THREAD_SEGMENT ? "_pending" : segment;
}

export function resolveThreadSegment(raw: string | null | undefined): string {
  if (typeof raw !== "string") return GLOBAL_THREAD_SEGMENT;
  const normalized = toSafeThreadAttachmentSegment(raw);
  if (normalized === null) return GLOBAL_THREAD_SEGMENT;
  // Delegated thread ids share a prefix longer than the segment, so ids that may be cut get a hash.
  if (raw.length <= THREAD_SEGMENT_MAX_CHARS) return normalized;
  const hash = NodeCrypto.createHash("sha256").update(raw).digest("hex").slice(0, 16);
  return `${normalized}-${hash}`;
}
