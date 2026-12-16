import "server-only";

/** An error that is safe to show to the caller. Everything else becomes a plain 500. */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
    public readonly headers?: Record<string, string>,
  ) {
    super(message);
  }
}

export const err = {
  badRequest: (message = "The request is not valid.", details?: unknown) =>
    new ApiError(400, "bad_request", message, details),
  validation: (details: unknown) => new ApiError(400, "validation_failed", "Some fields are not valid.", details),
  unauthorized: (message = "Please log in.") => new ApiError(401, "unauthorized", message),
  forbidden: (message = "You are not allowed to do this.") => new ApiError(403, "forbidden", message),
  notFound: (message = "Not found.") => new ApiError(404, "not_found", message),
  conflict: (message: string, code = "conflict") => new ApiError(409, code, message),
  tooLarge: () => new ApiError(413, "payload_too_large", "The request body is too large."),
  unsupported: () => new ApiError(415, "unsupported_media_type", "Send JSON with Content-Type: application/json."),
  tooMany: (retryAfterSec: number) =>
    new ApiError(429, "rate_limited", "Too many requests. Please try again later.", undefined, {
      "Retry-After": String(Math.max(1, Math.ceil(retryAfterSec))),
    }),
};
