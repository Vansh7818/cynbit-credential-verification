import { describe, expect, it } from "vitest";
import { parseCertificatesCsv, sanitizeCsvCell } from "@/lib/csv";

describe("CSV Import & Sanitization", () => {
  it("validates valid and invalid rows accurately", () => {
    const csv = [
      "holderName,programTitle,issueDate,expiresAt",
      "Neha Demo,Full Stack Lab,2026-12-01,2028-12-01",
      "A,Bad,not-a-date,",
    ].join("\n");

    const parsed = parseCertificatesCsv(csv);
    expect(parsed.error).toBeUndefined();
    expect(parsed.validCount).toBe(1);
    expect(parsed.invalidCount).toBe(1);
    expect(parsed.rows[0]?.valid).toBe(true);
    expect(parsed.rows[1]?.valid).toBe(false);
  });

  it("neutralizes spreadsheet formula injection prefixes", () => {
    expect(sanitizeCsvCell("=CMD|' /C calc'!A0")).toBe("'=CMD|' /C calc'!A0");
    expect(sanitizeCsvCell("+123")).toBe("'+123");
    expect(sanitizeCsvCell("Normal Text")).toBe("Normal Text");
  });
});
