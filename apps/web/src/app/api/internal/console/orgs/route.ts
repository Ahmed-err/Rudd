import { db } from "@rudd/db";
import { listOrgs, listQuerySchema } from "@/server/console/orgs";
import { consoleAuthFailure } from "@/server/console/signature";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" } as const;

// Sarmadax Console: every business on Rudd (?q=&status=&page=). Signed requests only.
export async function GET(request: Request): Promise<Response> {
  const denied = consoleAuthFailure(request, "", process.env.CONSOLE_API_SECRET);
  if (denied) return denied;
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const query = listQuerySchema.safeParse(params);
  if (!query.success) return Response.json({ error: "invalid" }, { status: 400, headers: noStore });
  return Response.json(await listOrgs(db, query.data), { headers: noStore });
}
