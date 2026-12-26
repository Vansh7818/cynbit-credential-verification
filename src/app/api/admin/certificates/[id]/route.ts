import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { evaluateVerificationState } from "@/lib/services/certificates";
import { handleApiError, jsonError } from "@/lib/errors";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return jsonError(401, "UNAUTHORIZED", "Authentication required.");
    }

    const { id } = await context.params;
    const certificate = await prisma.certificate.findUnique({
      where: { id },
      include: {
        issuedBy: { select: { name: true, email: true, role: true } },
        verifications: { take: 15, orderBy: { verifiedAt: "desc" } },
        auditLogs: {
          take: 15,
          orderBy: { createdAt: "desc" },
          include: { actor: { select: { name: true, email: true, role: true } } },
        },
      },
    });

    if (!certificate) {
      return jsonError(404, "NOT_FOUND", "Certificate record not found.");
    }

    const evaluation = evaluateVerificationState(certificate);
    return NextResponse.json(
      {
        certificate,
        evaluation,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
