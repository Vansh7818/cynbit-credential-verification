import { describe, expect, it } from "vitest";
import {
  buildCanonicalPayload,
  computeIntegrityHash,
  generateCertificateId,
  verifyIntegrityHash,
} from "@/lib/crypto";

describe("Certificate Integrity Cryptography", () => {
  const baseFields = {
    certificateId: "BE-2026-A7K9M2P4",
    holderName: "Aarav Mehta (Demo)",
    programTitle: "Full Stack Engineering Lab",
    issuerName: "BitElevate (Demo Prototype)",
    issueDate: new Date("2026-10-15T00:00:00.000Z"),
    expiresAt: new Date("2029-10-15T00:00:00.000Z"),
  };

  it("serializes canonically and deterministically", () => {
    const a = buildCanonicalPayload(baseFields);
    const b = buildCanonicalPayload({
      ...baseFields,
      certificateId: "  be-2026-a7k9m2p4  ",
      holderName: "  Aarav Mehta (Demo)  ",
      issueDate: "2026-10-15T00:00:00.000Z",
    });
    expect(a).toBe(b);
  });

  it("produces matching SHA-256 hash and verifies validly", () => {
    const hash = computeIntegrityHash(baseFields);
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
    expect(verifyIntegrityHash(baseFields, hash)).toBe(true);
  });

  it("detects tampered immutable fields", () => {
    const hash = computeIntegrityHash(baseFields);
    expect(
      verifyIntegrityHash({ ...baseFields, holderName: "Tampered Name" }, hash)
    ).toBe(false);
    expect(
      verifyIntegrityHash({ ...baseFields, expiresAt: null }, hash)
    ).toBe(false);
  });

  it("rejects malformed stored hashes safely", () => {
    expect(verifyIntegrityHash(baseFields, "not-a-sha256-hash")).toBe(false);
    expect(verifyIntegrityHash(baseFields, "")).toBe(false);
  });

  it("generates unique non-guessable Certificate IDs", () => {
    const ids = new Set<string>();
    for (let i = 0; i < 50; i += 1) {
      const id = generateCertificateId(2026);
      expect(id).toMatch(/^BE-2026-[2-9A-HJ-NP-Z]{8}$/);
      ids.add(id);
    }
    expect(ids.size).toBe(50);
  });
});
