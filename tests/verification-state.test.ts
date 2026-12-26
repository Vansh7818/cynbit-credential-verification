import { describe, expect, it } from "vitest";
import { CertificateStatus } from "@prisma/client";
import { computeIntegrityHash, hashClientIp } from "@/lib/crypto";
import { getClientIpFromHeaders } from "@/lib/rate-limit";
import { evaluateVerificationState } from "@/lib/services/certificates";

describe("Verification State Evaluation & Precedence", () => {
  const baseRecord = {
    certificateId: "BE-2026-A7K9M2P4",
    holderName: "Aarav Mehta (Demo)",
    programTitle: "Full Stack Engineering Lab",
    issuerName: "BitElevate (Demo Prototype)",
    issueDate: new Date("2026-01-15T00:00:00.000Z"),
    expiresAt: new Date("2099-01-15T00:00:00.000Z"),
    status: CertificateStatus.VALID,
  };

  const validHash = computeIntegrityHash(baseRecord);

  it("returns VALID for untampered, active, non-expired credentials", () => {
    const res = evaluateVerificationState({ ...baseRecord, integrityHash: validHash });
    expect(res).toEqual({ state: "VALID", integrityValid: true });
  });

  it("returns VALID for untampered, active, non-expiring credentials", () => {
    const rec = { ...baseRecord, expiresAt: null };
    const res = evaluateVerificationState({
      ...rec,
      integrityHash: computeIntegrityHash(rec),
    });
    expect(res).toEqual({ state: "VALID", integrityValid: true });
  });

  it("returns EXPIRED when expiresAt is in the past", () => {
    const rec = { ...baseRecord, expiresAt: new Date("2020-01-15T00:00:00.000Z") };
    const res = evaluateVerificationState({
      ...rec,
      integrityHash: computeIntegrityHash(rec),
    });
    expect(res).toEqual({ state: "EXPIRED", integrityValid: true });
  });

  it("returns REVOKED over EXPIRED when both apply", () => {
    const rec = {
      ...baseRecord,
      expiresAt: new Date("2020-01-15T00:00:00.000Z"),
      status: CertificateStatus.REVOKED,
    };
    const res = evaluateVerificationState({
      ...rec,
      integrityHash: computeIntegrityHash(rec),
    });
    expect(res).toEqual({ state: "REVOKED", integrityValid: true });
  });

  it("returns INTEGRITY_ERROR over REVOKED and EXPIRED when hash mismatches", () => {
    const tamperedHash = `${validHash.slice(0, -1)}${validHash.endsWith("0") ? "1" : "0"}`;
    const res = evaluateVerificationState({
      ...baseRecord,
      status: CertificateStatus.REVOKED,
      expiresAt: new Date("2020-01-15T00:00:00.000Z"),
      integrityHash: tamperedHash,
    });
    expect(res).toEqual({ state: "INTEGRITY_ERROR", integrityValid: false });
  });
});

describe("Privacy & Client IP Utilities", () => {
  it("hashes client IPs deterministically without returning raw IP", () => {
    const hash = hashClientIp("203.0.113.42");
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
    expect(hash).not.toContain("203.0.113.42");
    expect(hashClientIp("203.0.113.42")).toBe(hash);
    expect(hashClientIp(null)).toBeNull();
  });

  it("extracts first IP from x-forwarded-for or falls back cleanly", () => {
    const headers = new Headers({ "x-forwarded-for": "198.51.100.1, 10.0.0.1" });
    expect(getClientIpFromHeaders(headers)).toBe("198.51.100.1");
    expect(getClientIpFromHeaders(new Headers({ "x-real-ip": "198.51.100.2" }))).toBe(
      "198.51.100.2"
    );
    expect(getClientIpFromHeaders(new Headers())).toBe("unknown");
  });
});
