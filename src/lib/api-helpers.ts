import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Resolves the current session or throws a 401. Use inside route handlers. */
export async function requireUser() {
  const session = await auth();
  if (!session?.user) throw new ApiError(401, "Authentication required.");
  return session.user;
}

/** Resolves the current session and throws a 403 unless the user is an admin. */
export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") throw new ApiError(403, "Admin access required.");
  return user;
}

/** Wraps a route handler so thrown ApiErrors (and unexpected errors) become clean JSON responses. */
export function withErrorHandling(
  fn: (req: Request, ctx: { params: Promise<Record<string, string>> }) => Promise<NextResponse>
) {
  return async (req: Request, ctx: { params: Promise<Record<string, string>> }) => {
    try {
      return await fn(req, ctx);
    } catch (err) {
      if (err instanceof ApiError) {
        return NextResponse.json({ error: err.message }, { status: err.status });
      }
      console.error("[api]", err);
      return NextResponse.json({ error: "Internal server error." }, { status: 500 });
    }
  };
}
