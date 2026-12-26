import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { createCertificateSchema } from "@/lib/validation";
import { issueCertificate, listCertificates } from "@/lib/services/certificates";
import { handleApiError, jsonError } from "@/lib/errors";

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return jsonError(401, "UNAUTHORIZED", "Authentication required.");
    }

    const sp = request.nextUrl.searchParams;
    const rawPage = Number.parseInt(sp.get("page") || "1", 10);
    const rawPageSize = Number.parseInt(sp.get("pageSize") || "12", 10);
    const data = await listCertificates({
      search: sp.get("search") || undefined,
      status: sp.get("status") || undefined,
      program: sp.get("program") || undefined,
      page: Number.isFinite(rawPage) ? Math.max(1, rawPage) : 1,
      pageSize: Number.isFinite(rawPageSize) ? rawPageSize : 12,
    });

    return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return jsonError(401, "UNAUTHORIZED", "Authentication required.");
    }

    const body = await request.json();
    const parsed = createCertificateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        400,
        "VALIDATION_ERROR",
        "Please fix the highlighted fields before issuing.",
        parsed.error.flatten().fieldErrors
      );
    }

    const created = await issueCertificate(parsed.data, session.userId);
    return NextResponse.json({ certificate: created }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
