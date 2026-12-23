import { NextRequest, NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { getUser, type SessionUser } from "./auth";
import { can, type Perm } from "./rbac";
import { rateLimit } from "./rate-limit";

export const ok = (data: unknown = {}, status = 200) => NextResponse.json(data, { status });
export const fail = (error: string, status = 400, extra: object = {}) =>
  NextResponse.json({ error, ...extra }, { status });

export const ip = (req: NextRequest) =>
  req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";

type Ctx<P> = { req: NextRequest; params: P; user: SessionUser | null };
type Opts = { auth?: boolean; perm?: Perm; limit?: { key: string; max: number; windowMs: number } };

/** Wraps a route handler with auth, permission, rate-limit and error handling. */
export function route<P = Record<string, string>>(
  opts: Opts,
  fn: (c: Ctx<P> & { user: SessionUser }) => Promise<NextResponse>,
) {
  return async (req: NextRequest, ctx: { params: Promise<P> }) => {
    try {
      if (opts.limit && !rateLimit(`${opts.limit.key}:${ip(req)}`, opts.limit.max, opts.limit.windowMs))
        return fail("Too many requests. Please wait a moment and try again.", 429);
      const user = await getUser();
      if ((opts.auth || opts.perm) && !user) return fail("Authentication required", 401);
      if (opts.perm && !can(user!.roles, opts.perm)) return fail("You do not have permission to do this", 403);
      return await fn({ req, params: await ctx.params, user: user as SessionUser });
    } catch (e) {
      if (e instanceof ZodError)
        return fail(e.issues[0] ? `${e.issues[0].path.join(".") || "input"}: ${e.issues[0].message}` : "Invalid input", 422);
      console.error("[api]", e);
      return fail("Something went wrong on our side.", 500);
    }
  };
}

export async function body<T>(req: NextRequest, schema: ZodType<T>): Promise<T> {
  const json = await req.json().catch(() => ({}));
  return schema.parse(json);
}

/** strip HTML-ish tags from plain-text user input (output is also escaped by React) */
export const clean = (s: string) => s.replace(/<[^>]*>/g, "").trim();
