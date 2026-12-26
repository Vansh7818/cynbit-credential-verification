import { NextRequest, NextResponse } from "next/server";
import { getSession, hasRole } from "@/lib/auth";
import { MAX_CSV_BYTES, parseCertificatesCsv } from "@/lib/csv";
import { bulkImportCertificates } from "@/lib/services/certificates";
import { handleApiError, jsonError } from "@/lib/errors";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return jsonError(401, "UNAUTHORIZED", "Authentication required.");
    }

    if (!hasRole(session, ["ADMIN"])) {
      return jsonError(
        403,
        "FORBIDDEN",
        "Only administrators are authorized to bulk import credentials."
      );
    }

    const body = (await request.json()) as { csv?: string; dryRun?: boolean };
    const csv = typeof body?.csv === "string" ? body.csv : "";
    if (!csv) {
      return jsonError(400, "VALIDATION_ERROR", "CSV content is required.");
    }

    if (Buffer.byteLength(csv, "utf8") > MAX_CSV_BYTES) {
      return jsonError(413, "PAYLOAD_TOO_LARGE", "CSV file exceeds 1 MB limit.");
    }

    const parsed = parseCertificatesCsv(csv);
    if (parsed.error) {
      return jsonError(400, "CSV_PARSE_ERROR", parsed.error);
    }

    if (body.dryRun) {
      return NextResponse.json({
        dryRun: true,
        validCount: parsed.validCount,
        invalidCount: parsed.invalidCount,
        rows: parsed.rows,
      });
    }

    if (parsed.validCount === 0) {
      return jsonError(
        400,
        "NO_VALID_ROWS",
        "No valid rows found in CSV. Fix errors before importing."
      );
    }

    const validData = parsed.rows
      .filter((r): r is typeof r & { data: NonNullable<typeof r.data> } => r.valid && !!r.data)
      .map((r) => r.data);

    const summary = await bulkImportCertificates(validData, session.userId);
    return NextResponse.json({
      dryRun: false,
      invalidRowsSkipped: parsed.invalidCount,
      ...summary,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
