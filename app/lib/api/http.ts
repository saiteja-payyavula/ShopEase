import { NextResponse, type NextRequest } from "next/server";
import { z, type ZodType } from "zod";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function jsonResponse(data: unknown, status = 200) {
  return NextResponse.json(
    { data },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

export function errorResponse(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json(
      {
        error: {
          code: error.code,
          message: error.message,
          ...(error.details === undefined ? {} : { details: error.details }),
        },
      },
      {
        status: error.status,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  const prismaCode =
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
      ? error.code
      : null;

  if (prismaCode === "P2002") {
    return NextResponse.json(
      {
        error: {
          code: "CONFLICT",
          message: "A record with that value already exists.",
        },
      },
      { status: 409, headers: { "Cache-Control": "no-store" } },
    );
  }
  if (prismaCode === "P2025") {
    return NextResponse.json(
      {
        error: {
          code: "NOT_FOUND",
          message: "The requested record was not found.",
        },
      },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }
  if (prismaCode === "P2003") {
    return NextResponse.json(
      {
        error: {
          code: "RELATION_CONFLICT",
          message: "The request conflicts with related records.",
        },
      },
      { status: 409, headers: { "Cache-Control": "no-store" } },
    );
  }

  const errorName =
    error instanceof Error ? error.name : "UnknownError";
const errorMessage =
  error instanceof Error ? error.message : String(error);

console.error("ShopEase API request failed.", {
  errorName,
  prismaCode,
  errorMessage,
}); 
return NextResponse.json(
    {
      error: {
        code: "INTERNAL_ERROR",
        message: "An unexpected error occurred.",
      },
    },
    { status: 500, headers: { "Cache-Control": "no-store" } },
  );
}

export async function readJson<TSchema extends ZodType>(
  request: Request,
  schema: TSchema,
): Promise<z.output<TSchema>> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    throw new ApiError(
      "Content-Type must be application/json.",
      415,
      "UNSUPPORTED_MEDIA_TYPE",
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new ApiError("Request body must be valid JSON.", 400, "INVALID_JSON");
  }

  const result = schema.safeParse(body);
  if (!result.success) {
    throw new ApiError(
      "Request validation failed.",
      400,
      "VALIDATION_ERROR",
      result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    );
  }
  return result.data;
}

export function parseQuery<TSchema extends ZodType>(
  schema: TSchema,
  params: URLSearchParams,
): z.output<TSchema> {
  const query: Record<string, string> = {};
  params.forEach((value, key) => {
    query[key] = value;
  });
  const result = schema.safeParse(query);
  if (!result.success) {
    throw new ApiError(
      "Query validation failed.",
      400,
      "VALIDATION_ERROR",
      result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    );
  }
  return result.data;
}

export function assertSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin) {
    return;
  }

  try {
    if (new URL(origin).origin !== new URL(request.url).origin) {
      throw new ApiError("Cross-origin requests are not allowed.", 403, "FORBIDDEN");
    }
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError("Invalid request origin.", 403, "FORBIDDEN");
  }
}

export function publicUser(user: {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: string;
  createdAt: Date;
}) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    role: user.role,
    createdAt: user.createdAt,
  };
}
