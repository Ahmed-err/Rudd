import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { signConsoleRequest } from "@/server/console/signature";

const orgs = vi.hoisted(() => ({ listOrgs: vi.fn(), getOrg: vi.fn() }));
vi.mock("@rudd/db", () => ({ db: {} }));
vi.mock("@/server/console/orgs", async (orig) => ({ ...(await orig<typeof import("@/server/console/orgs")>()), ...orgs }));

const { GET: list } = await import("./route");
const { GET: detail } = await import("./[id]/route");

const SECRET = "c".repeat(48);
const signed = (path: string, header?: string) =>
  new Request(`https://rudd.sarmadax.com${path}`, {
    headers: { authorization: header ?? signConsoleRequest(SECRET, { method: "GET", pathWithQuery: path, body: "" }) },
  });

beforeEach(() => {
  process.env.CONSOLE_API_SECRET = SECRET;
  orgs.listOrgs.mockResolvedValue({ rows: [], total: 0, page: 1 });
  orgs.getOrg.mockResolvedValue(null);
});
afterEach(() => {
  Reflect.deleteProperty(process.env, "CONSOLE_API_SECRET");
  vi.clearAllMocks();
});

describe("GET /api/internal/console/orgs", () => {
  it("answers a signed request and passes the parsed query on", async () => {
    const res = await list(signed("/api/internal/console/orgs?q=smile&status=all&page=2"));
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(orgs.listOrgs).toHaveBeenCalledWith({}, { q: "smile", status: "all", page: 2 });
  });

  it("refuses bad signatures (401), a missing secret (503) and bad queries (400), without reading data", async () => {
    expect((await list(signed("/api/internal/console/orgs", "Sarmadax 1.00"))).status).toBe(401);
    expect((await list(signed("/api/internal/console/orgs?page=1", signConsoleRequest(SECRET, {
      method: "GET", pathWithQuery: "/api/internal/console/orgs?page=2", body: "",
    })))).status).toBe(401);
    expect((await list(signed("/api/internal/console/orgs?status=bogus"))).status).toBe(400);
    Reflect.deleteProperty(process.env, "CONSOLE_API_SECRET");
    expect((await list(signed("/api/internal/console/orgs"))).status).toBe(503);
    expect(orgs.listOrgs).not.toHaveBeenCalled();
  });
});

describe("GET /api/internal/console/orgs/[id]", () => {
  const params = (id: string) => ({ params: Promise.resolve({ id }) });
  it("404s an unknown business and returns a known one", async () => {
    const path = "/api/internal/console/orgs/abc";
    expect((await detail(signed(path), params("abc"))).status).toBe(404);
    orgs.getOrg.mockResolvedValueOnce({ org: { id: "abc" }, notes: null, payments: [], events: [] });
    const res = await detail(signed(path), params("abc"));
    expect(res.status).toBe(200);
    expect((await res.json()).org.id).toBe("abc");
  });
  it("is signed only", async () => {
    expect((await detail(signed("/api/internal/console/orgs/abc", "Sarmadax 1.00"), params("abc"))).status).toBe(401);
    expect(orgs.getOrg).not.toHaveBeenCalled();
  });
});
