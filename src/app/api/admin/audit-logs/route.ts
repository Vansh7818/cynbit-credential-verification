import { NextRequest, NextResponse } from "next/server";
import { getSession, hasRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { handleApiError, jsonError } from "@/lib/errors";

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return jsonError(401, "UNAUTHORIZED", "Authentication required.");
    }

    if (!hasRole(session, ["ADMIN"])) {
      return jsonError(
        403,
        "FORBIDDEN",
        "Only administrators can access audit logs."
      );
    }

    const parsedPage = Number.parseInt(
      request.nextUrl.searchParams.get("page") || "1",
      10
    );
    const page = Number.isFinite(parsedPage) ? Math.max(1, parsedPage) : 1;
    const pageSize = 20;

    const [items, total] = await Promise.all([
      prisma.auditLog.findMany({
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: "desc" },
        include: {
          actor: { select: { name: true, email: true, role: true } },
          certificate: { select: { certificateId: true } },
        },
      }),
      prisma.auditLog.count(),
    ]);

    return NextResponse.json(
      {
        items,
        total,
        page,
        pageSize,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
