import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

// Same scheme as @sarmadax/console-auth in sarmadax-platform; keep the two in step.
// Authorization: Sarmadax <ts>.<hex hmac-sha256(secret, ts \n METHOD \n pathWithQuery \n rawBody)>, ts within ±300 s.
export const CONSOLE_SECRET_MIN_LENGTH = 32;
const MAX_SKEW_SECONDS = 300;
const HEADER = /^Sarmadax ([0-9]{1,12})\.([0-9a-f]{64})$/;

export type ConsoleRequest = { method: string; pathWithQuery: string; body: string; now?: Date };

const mac = (secret: string, ts: number, req: ConsoleRequest): string =>
  createHmac("sha256", secret).update(`${ts}\n${req.method.toUpperCase()}\n${req.pathWithQuery}\n${req.body}`).digest("hex");

export const signConsoleRequest = (secret: string, req: ConsoleRequest): string => {
  const ts = Math.floor((req.now ?? new Date()).getTime() / 1000);
  return `Sarmadax ${ts}.${mac(secret, ts, req)}`;
};

export const verifyConsoleRequest = (secret: string, header: string | null, req: ConsoleRequest): boolean => {
  if (secret.length < CONSOLE_SECRET_MIN_LENGTH || !header) return false;
  const m = HEADER.exec(header);
  if (!m?.[1] || !m[2]) return false;
  const ts = Number(m[1]);
  const nowSec = Math.floor((req.now ?? new Date()).getTime() / 1000);
  if (Math.abs(nowSec - ts) > MAX_SKEW_SECONDS) return false;
  const given = Buffer.from(m[2], "hex");
  const expected = Buffer.from(mac(secret, ts, req), "hex");
  return given.length === expected.length && timingSafeEqual(given, expected);
};

const noStore = { "Cache-Control": "no-store" } as const;

// 503 when CONSOLE_API_SECRET is unset or short, 401 on a missing or wrong signature, null when authentic.
export const consoleAuthFailure = (request: Request, rawBody: string, secret: string | undefined, now = new Date()): Response | null => {
  if (!secret || secret.length < CONSOLE_SECRET_MIN_LENGTH) return new Response("Unavailable", { status: 503, headers: noStore });
  const url = new URL(request.url);
  const ok = verifyConsoleRequest(secret, request.headers.get("authorization"), {
    method: request.method,
    pathWithQuery: url.pathname + url.search,
    body: rawBody,
    now,
  });
  return ok ? null : new Response("Unauthorized", { status: 401, headers: noStore });
};
