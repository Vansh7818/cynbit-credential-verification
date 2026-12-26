import { NextRequest, NextResponse } from "next/server";
import { certificateIdSchema } from "@/lib/validation";
import { verifyCertificateById } from "@/lib/services/certificates";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { handleApiError, jsonError } from "@/lib/errors";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ certificateId: string }> }
) {
  try {
    const ip = getClientIpFromHeaders(request.headers);
    const limit = checkRateLimit(`verify:${ip}`, 60, 60_000);
    if (!limit.allowed) {
      return jsonError(
        429,
        "RATE_LIMITED",
        "Too many verification requests. Please wait a minute and try again."
      );
    }

    const { certificateId } = await context.params;
    const parsed = certificateIdSchema.safeParse(certificateId);
    if (!parsed.success) {
      return jsonError(
        400,
        "INVALID_CERTIFICATE_ID",
        parsed.error.issues[0]?.message || "Invalid Certificate ID format."
      );
    }

    const sourceParam = request.nextUrl.searchParams.get("source");
    const source =
      sourceParam === "qr" || sourceParam === "api" ? sourceParam : "web";

    const result = await verifyCertificateById(parsed.data, {
      source,
      clientIp: ip,
      logEvent: true,
    });

    if (!result.found) {
      return NextResponse.json(
        {
          found: false,
          state: "NOT_FOUND",
          certificate: null,
          message: "No credential matched this Certificate ID.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(result, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
