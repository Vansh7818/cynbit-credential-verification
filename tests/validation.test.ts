import { describe, expect, it } from "vitest";
import {
  certificateIdSchema,
  createCertificateSchema,
  revokeCertificateSchema,
} from "@/lib/validation";

describe("Zod Validation Schemas", () => {
  it("normalizes valid certificate IDs", () => {
    const parsed = certificateIdSchema.safeParse("  be-2026-abc123  ");
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data).toBe("BE-2026-ABC123");
  });

  it("rejects invalid certificate ID characters", () => {
    expect(certificateIdSchema.safeParse("BE/2026/DROP").success).toBe(false);
    expect(certificateIdSchema.safeParse("ab").success).toBe(false);
  });

  it("rejects expiration date before issue date", () => {
    const res = createCertificateSchema.safeParse({
      holderName: "Test Holder",
      programTitle: "Full Stack Lab",
      issueDate: "2026-10-15",
      expiresAt: "2026-10-10",
    });
    expect(res.success).toBe(false);
  });

  it("enforces minimum revocation reason length", () => {
    expect(revokeCertificateSchema.safeParse({ reason: "bad" }).success).toBe(false);
    expect(
      revokeCertificateSchema.safeParse({ reason: "Reissued under updated cohort." }).success
    ).toBe(true);
  });
});
