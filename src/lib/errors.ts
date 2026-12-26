import { NextResponse } from "next/server";

export class AppError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly fieldErrors?: Record<string, string[]>;

  constructor(
    status: number,
    code: string,
    message: string,
    fieldErrors?: Record<string, string[]>
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

export function jsonError(
  status: number,
  code: string,
  message: string,
  fieldErrors?: Record<string, string[]>
) {
  return NextResponse.json(
    {
      error: {
        code,
        message,
        ...(fieldErrors ? { fieldErrors } : {}),
      },
    },
    { status }
  );
}

export function handleApiError(error: unknown) {
  if (error instanceof AppError) {
    return jsonError(error.status, error.code, error.message, error.fieldErrors);
  }

  if (error instanceof SyntaxError) {
    return jsonError(400, "INVALID_JSON", "Request body must be valid JSON.");
  }

  // Handle Prisma unique constraint errors cleanly
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code: string }).code === "P2002"
  ) {
    return jsonError(
      409,
      "CONFLICT",
      "A record with this unique identifier already exists."
    );
  }

  console.error("[API_ERROR]", error);
  return jsonError(500, "INTERNAL_ERROR", "An unexpected server error occurred.");
}
