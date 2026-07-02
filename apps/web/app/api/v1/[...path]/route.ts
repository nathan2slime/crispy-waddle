import type { NextRequest } from "next/server";

/** Runtime origin used by the web app to reach the Rust API service. */
const API_ORIGIN = process.env.KAIRO_API_ORIGIN ?? "http://localhost:8080";

/** Route context provided by Next.js for the catch-all API proxy. */
type ProxyRouteContext = {
  /** Dynamic API path segments received after `/api/v1/`. */
  params: Promise<{
    /** Path segments forwarded to the Rust API. */
    path: string[];
  }>;
};

/** HTTP methods that cannot send a request body. */
const BODYLESS_METHODS = new Set(["DELETE", "GET", "HEAD"]);

/**
 * Builds the target Rust API URL while preserving the incoming query string.
 *
 * @param request - Incoming Next.js request received by the proxy route.
 * @param path - Catch-all path segments that should be forwarded.
 * @returns Absolute URL pointing to the Rust API.
 */
const buildApiUrl = (request: NextRequest, path: string[]) => {
  const url = new URL(`/api/v1/${path.join("/")}`, API_ORIGIN);
  url.search = request.nextUrl.search;

  return url;
};

/**
 * Copies only request headers that are relevant for API authentication and JSON payloads.
 *
 * @param request - Incoming browser request.
 * @returns Headers accepted by the Rust API proxy target.
 */
const buildForwardHeaders = (request: NextRequest) => {
  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  const cookie = request.headers.get("cookie");
  const authorization = request.headers.get("authorization");

  if (contentType) {
    headers.set("content-type", contentType);
  }

  if (cookie) {
    headers.set("cookie", cookie);
  }

  if (authorization) {
    headers.set("authorization", authorization);
  }

  return headers;
};

/**
 * Removes transport-level headers that should be recalculated by Next.js.
 *
 * @param response - Response returned by the Rust API.
 * @returns Headers safe to send back to the browser.
 */
const buildResponseHeaders = (response: Response) => {
  const headers = new Headers(response.headers);

  headers.delete("content-encoding");
  headers.delete("content-length");
  headers.delete("set-cookie");
  headers.delete("transfer-encoding");

  return headers;
};

const getSetCookieHeaders = (headers: Headers) => {
  const headersWithSetCookie = headers as Headers & { getSetCookie?: () => string[] };
  const setCookieHeaders = headersWithSetCookie.getSetCookie?.();

  if (setCookieHeaders?.length) {
    return setCookieHeaders;
  }

  const setCookieHeader = headers.get("set-cookie");

  return setCookieHeader ? [setCookieHeader] : [];
};

/**
 * Forwards an auth/API request from the Next.js app to the Rust service.
 *
 * This keeps browser calls same-origin, allowing the Rust API to use secure
 * HTTP-only cookies without requiring CORS for local development.
 *
 * @param request - Incoming Next.js request.
 * @param context - Catch-all route context with path segments.
 * @returns Proxied Rust API response.
 */
const forwardToRustApi = async (request: NextRequest, context: ProxyRouteContext) => {
  const { path } = await context.params;
  const targetUrl = buildApiUrl(request, path);
  const init: RequestInit = {
    method: request.method,
    headers: buildForwardHeaders(request),
    redirect: "manual",
  };

  if (!BODYLESS_METHODS.has(request.method)) {
    init.body = await request.arrayBuffer();
  }

  const response = await fetch(targetUrl, init);
  const responseHeaders = buildResponseHeaders(response);

  for (const setCookieHeader of getSetCookieHeaders(response.headers)) {
    responseHeaders.append("set-cookie", setCookieHeader);
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: responseHeaders,
  });
};

export const GET = forwardToRustApi;
export const POST = forwardToRustApi;
export const PUT = forwardToRustApi;
export const PATCH = forwardToRustApi;
export const DELETE = forwardToRustApi;
