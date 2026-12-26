import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation";
import { attachSessionCookie, createSessionToken } from "@/lib/auth";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { handleApiError, jsonError } from "@/lib/errors";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIpFromHeaders(request.headers);
    const limit = checkRateLimit(`login:${ip}`, 15, 60_000);
    if (!limit.allowed) {
      return jsonError(
        429,
        "RATE_LIMITED",
        "Too many sign-in attempts. Please wait a minute and try again."
      );
    }

    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        400,
        "VALIDATION_ERROR",
        "Please check your email and password.",
        parsed.error.flatten().fieldErrors
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
      select: {
        id: true,
        name: true,
        email: true,
        passwordHash: true,
        role: true,
      },
    });

    // Always run bcrypt compare to keep response timing consistent
    const dummyHash = "$2b$12$C6UzMDM.H6dfI/f/IKcEeO0uE7O6R1eP6o7q6aN8s8jG9f1fV5z5K";
    const passwordMatches = await bcrypt.compare(
      parsed.data.password,
      user?.passwordHash || dummyHash
    );

    if (!user || !passwordMatches) {
      return jsonError(401, "INVALID_CREDENTIALS", "Invalid email or password.");
    }

    const token = await createSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    const response = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
    attachSessionCookie(response, token);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
