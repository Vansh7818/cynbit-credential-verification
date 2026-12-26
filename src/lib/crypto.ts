import crypto from "crypto";
import { getIpHashSalt } from "./env";

export interface CanonicalCertificateFields {
  certificateId: string;
  holderName: string;
  programTitle: string;
  issuerName: string;
  issueDate: Date | string;
  expiresAt: Date | string | null | undefined;
}

function normalizeIsoDate(value: Date | string | null | undefined): string | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid date provided for canonical certificate serialization.");
  }
  return date.toISOString();
}

/**
 * Deterministic canonical JSON serialization of immutable certificate fields.
 * Keys are strictly ordered so hashes remain stable across runtimes and queries.
 */
export function buildCanonicalPayload(fields: CanonicalCertificateFields): string {
  const canonical = {
    certificateId: fields.certificateId.trim().toUpperCase(),
    expiresAt: normalizeIsoDate(fields.expiresAt),
    holderName: fields.holderName.trim(),
    issueDate: normalizeIsoDate(fields.issueDate),
    issuerName: fields.issuerName.trim(),
    programTitle: fields.programTitle.trim(),
  };

  return JSON.stringify(canonical);
}

/**
 * Computes a lowercase hex SHA-256 integrity hash over canonical immutable fields.
 */
export function computeIntegrityHash(fields: CanonicalCertificateFields): string {
  const payload = buildCanonicalPayload(fields);
  return crypto.createHash("sha256").update(payload, "utf8").digest("hex");
}

/**
 * Constant-time SHA-256 comparison to avoid timing side channels.
 */
export function verifyIntegrityHash(
  fields: CanonicalCertificateFields,
  storedHash: string
): boolean {
  if (!storedHash || !/^[a-f0-9]{64}$/i.test(storedHash)) {
    return false;
  }

  const expectedHex = computeIntegrityHash(fields);
  const expectedBuf = Buffer.from(expectedHex, "hex");
  const actualBuf = Buffer.from(storedHash.toLowerCase(), "hex");

  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

/**
 * Generates a unique, non-guessable Certificate ID using CSPRNG.
 * Example output: BE-2026-K9M2P4X7
 */
const ID_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export function generateCertificateId(year = new Date().getUTCFullYear()): string {
  const bytes = crypto.randomBytes(8);
  let suffix = "";
  for (const byte of bytes) {
    suffix += ID_ALPHABET[byte % ID_ALPHABET.length];
  }
  return `BE-${year}-${suffix}`;
}

/**
 * Salted one-way hash for client IP addresses so raw PII IPs are never persisted.
 */
export function hashClientIp(ip: string | null | undefined): string | null {
  if (!ip) return null;
  const salt = getIpHashSalt();
  return crypto.createHash("sha256").update(`${salt}:${ip}`, "utf8").digest("hex");
}
