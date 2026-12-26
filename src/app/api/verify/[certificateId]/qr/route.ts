import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import { certificateIdSchema } from "@/lib/validation";
import { getAppUrl } from "@/lib/env";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { jsonError, handleApiError } from "@/lib/errors";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ certificateId: string }> }
) {
  try {
    const ip = getClientIpFromHeaders(request.headers);
    const limit = checkRateLimit(`qr:${ip}`, 120, 60_000);
    if (!limit.allowed) {
      return jsonError(
        429,
        "RATE_LIMITED",
        "Too many QR code requests. Please wait a minute and try again."
      );
    }

    const { certificateId } = await context.params;
    const parsed = certificateIdSchema.safeParse(certificateId);
    if (!parsed.success) {
      return jsonError(400, "INVALID_CERTIFICATE_ID", "Invalid Certificate ID.");
    }

    const targetUrl = `${getAppUrl()}/certificate/${encodeURIComponent(
      parsed.data
    )}?source=qr`;

    const svg = await QRCode.toString(targetUrl, {
      type: "svg",
      errorCorrectionLevel: "M",
      margin: 2,
      width: 240,
      color: {
        dark: "#0b192c",
        light: "#ffffff",
      },
    });

    return new NextResponse(svg, {
      status: 200,
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
