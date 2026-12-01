import { describe, expect, it } from "vitest";
import { consoleAuthFailure, signConsoleRequest, verifyConsoleRequest } from "./signature";

const SECRET = "s".repeat(40);
const now = new Date("2026-12-01T10:00:00Z");
const path = "/api/internal/console/orgs?q=&status=all&page=1";

describe("console signature", () => {
  it("matches the Sarmadax Console's own signer (known vector from @sarmadax/console-auth)", () => {
    expect(signConsoleRequest("k".repeat(40), { method: "GET", pathWithQuery: "/x", body: "", now: new Date(1764237600_000) }))
      .toBe("Sarmadax 1764237600.17c8990f89a25a02204ff4d8c3812f938a8b5659fb3ac28f53113d826aac30b8");
  });

  it("binds the signature to method, path with query, body, secret and time", () => {
    const h = signConsoleRequest(SECRET, { method: "GET", pathWithQuery: path, body: "", now });
    const req = { method: "GET", pathWithQuery: path, body: "", now };
    expect(verifyConsoleRequest(SECRET, h, req)).toBe(true);
    expect(verifyConsoleRequest(SECRET, h, { ...req, method: "POST" })).toBe(false);
    expect(verifyConsoleRequest(SECRET, h, { ...req, pathWithQuery: path.replace("page=1", "page=2") })).toBe(false);
    expect(verifyConsoleRequest(SECRET, h, { ...req, body: "x" })).toBe(false);
    expect(verifyConsoleRequest("x".repeat(40), h, req)).toBe(false);
    expect(verifyConsoleRequest(SECRET, h, { ...req, now: new Date(now.getTime() + 301_000) })).toBe(false);
    expect(verifyConsoleRequest(SECRET, "Sarmadax 1.00", req)).toBe(false);
    expect(verifyConsoleRequest("short", h, req)).toBe(false);
  });

  it("503 without a usable secret, 401 on a bad signature, null when authentic", () => {
    const request = (authorization: string) => new Request(`https://rudd.sarmadax.com${path}`, { headers: { authorization } });
    const good = signConsoleRequest(SECRET, { method: "GET", pathWithQuery: path, body: "" });
    expect(consoleAuthFailure(request(good), "", undefined)?.status).toBe(503);
    expect(consoleAuthFailure(request(good), "", "short")?.status).toBe(503);
    expect(consoleAuthFailure(request("Sarmadax 1.00"), "", SECRET)?.status).toBe(401);
    expect(consoleAuthFailure(request(good), "", SECRET)).toBeNull();
  });
});
