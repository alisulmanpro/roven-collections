import "server-only";
import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { ZodError, type ZodType } from "zod";
import type { Role } from "@/generated/prisma/client";
import { getSessionUser, type SessionUser } from "../auth";
import { ApiError, err } from "./errors";
import { hit } from "./rate-limit";

const MAX_BODY = 100_000; // bytes

type RouteContext = { params: Promise<Record<string, string>> };

export type ApiContext<B, Q> = {
  req: NextRequest;
  user: SessionUser | null;
  body: B;
  query: Q;
  params: Record<string, string>;
  ip: string;
};

type Limit<B, Q> = {
  /** Name of the counter, e.g. "login". */
  name: string;
  limit: number;
  windowSec: number;
  /** What to count by. Default: the caller's IP address. */
  by?: (c: ApiContext<B, Q>) => string;
};

type Options<B, Q> = {
  /** "any" = any active team member, or a list of allowed roles. Leave out for a public API. */
  auth?: "any" | Role[];
  /** Zod schema for the JSON body. Use z.strictObject so unknown fields are rejected. */
  body?: ZodType<B>;
  /** Zod schema for the query string. */
  query?: ZodType<Q>;
  rateLimit?: Limit<B, Q>[];
};

export function clientIp(req: Request): string {
  return (
    req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown"
  );
}

/** Browsers send Origin on writes. It must be this same site. */
function checkOrigin(req: NextRequest, needsLogin: boolean) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return;
  const origin = req.headers.get("origin");
  if (!origin) {
    if (needsLogin) throw err.forbidden("Missing Origin header.");
    return;
  }
  let host: string;
  try {
    host = new URL(origin).host;
  } catch {
    throw err.forbidden("Bad Origin header.");
  }
  if (host !== req.headers.get("host")) throw err.forbidden("Cross-site requests are not allowed.");
}

async function readJson(req: NextRequest): Promise<unknown> {
  const type = req.headers.get("content-type") ?? "";
  if (!type.toLowerCase().startsWith("application/json")) throw err.unsupported();
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > MAX_BODY) throw err.tooLarge();
  const text = await req.text();
  if (Buffer.byteLength(text) > MAX_BODY) throw err.tooLarge();
  try {
    return JSON.parse(text);
  } catch {
    throw err.badRequest("The body is not valid JSON.");
  }
}

function parse<T>(schema: ZodType<T>, value: unknown): T {
  const r = schema.safeParse(value);
  if (r.success) return r.data;
  throw err.validation(r.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })));
}

/** Plain JSON answer. Never cached. */
export function json(data: unknown, status = 200, headers?: Record<string, string>): Response {
  return NextResponse.json(data, { status, headers });
}

/**
 * Public, cacheable JSON for GET APIs. The CDN may keep it for a minute and serve
 * it stale for five more while it refreshes. An ETag lets the browser skip
 * the download (304) when nothing changed.
 */
export function cachedJson(req: Request, data: unknown, sMaxAge = 60, staleSec = 300): Response {
  const body = JSON.stringify(data);
  const etag = `W/"${createHash("sha1").update(body).digest("base64url")}"`;
  const headers = {
    ETag: etag,
    "Cache-Control": `public, max-age=0, s-maxage=${sMaxAge}, stale-while-revalidate=${staleSec}`,
  };
  if (req.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers });
  return new Response(body, { status: 200, headers: { ...headers, "Content-Type": "application/json" } });
}

function fail(e: unknown): Response {
  if (e instanceof ApiError) {
    return NextResponse.json(
      { error: { code: e.code, message: e.message, ...(e.details ? { details: e.details } : {}) } },
      { status: e.status, headers: e.headers },
    );
  }
  if (e instanceof ZodError) {
    return NextResponse.json({ error: { code: "validation_failed", message: "Some fields are not valid." } }, { status: 400 });
  }
  // Unknown problem: log the type only (no request data), show nothing.
  console.error("[api] unexpected error:", e instanceof Error ? `${e.name}: ${e.message}` : "unknown");
  return NextResponse.json({ error: { code: "server_error", message: "Something went wrong." } }, { status: 500 });
}

/**
 * Wraps a route handler with the shared rules, in this order:
 * origin check, login and role check, query and body validation, rate limits.
 * Always answers with the same JSON error shape. Answers are `Cache-Control: no-store`
 * unless the handler sets its own (see cachedJson).
 */
export function route<B = undefined, Q = undefined>(
  options: Options<B, Q>,
  handler: (c: ApiContext<B, Q>) => Promise<Response>,
) {
  return async (req: NextRequest, ctx: RouteContext): Promise<Response> => {
    let res: Response;
    try {
      checkOrigin(req, Boolean(options.auth));

      let user: SessionUser | null = null;
      if (options.auth) {
        user = await getSessionUser();
        if (!user) throw err.unauthorized();
        if (options.auth !== "any" && !options.auth.includes(user.role)) throw err.forbidden();
      }

      const query = options.query ? parse(options.query, Object.fromEntries(req.nextUrl.searchParams)) : (undefined as Q);
      const body = options.body ? parse(options.body, await readJson(req)) : (undefined as B);
      const c: ApiContext<B, Q> = { req, user, body, query, params: await ctx.params, ip: clientIp(req) };

      for (const l of options.rateLimit ?? []) {
        const r = await hit(l.name, l.by ? l.by(c) : c.ip, l.limit, l.windowSec);
        if (!r.ok) throw err.tooMany(r.retryAfterSec);
      }
      res = await handler(c);
    } catch (e) {
      res = fail(e);
    }
    if (!res.headers.has("Cache-Control")) res.headers.set("Cache-Control", "no-store");
    res.headers.set("X-Content-Type-Options", "nosniff");
    return res;
  };
}
