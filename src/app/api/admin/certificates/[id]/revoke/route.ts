import { NextRequest, NextResponse } from "next/server";
import { getSession, hasRole } from "@/lib/auth";
import { revokeCertificateSchema } from "@/lib/validation";
import { revokeCertificate } from "@/lib/services/certificates";
import { handleApiError, jsonError } from "@/lib/errors";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return jsonError(401, "UNAUTHORIZED", "Authentication required.");
    }

    if (!hasRole(session, ["ADMIN"])) {
      return jsonError(
        403,
        "FORBIDDEN",
        "Only administrators are authorized to revoke credentials."
      );
    }

    const { id } = await context.params;
    const body = await request.json();
    const parsed = revokeCertificateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        400,
        "VALIDATION_ERROR",
        "A valid revocation reason is required.",
        parsed.error.flatten().fieldErrors
      );
    }

    const updated = await revokeCertificate(id, parsed.data.reason, session.userId);
    return NextResponse.json({ certificate: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
