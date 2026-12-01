import { db } from "@rudd/db";
import { getOrg } from "@/server/console/orgs";
import { consoleAuthFailure } from "@/server/console/signature";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" } as const;

// Sarmadax Console: one business by id. Signed requests only.
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  const denied = consoleAuthFailure(request, "", process.env.CONSOLE_API_SECRET);
  if (denied) return denied;
  const { id } = await params;
  const detail = await getOrg(db, id);
  return detail
    ? Response.json(detail, { headers: noStore })
    : Response.json({ error: "notFound" }, { status: 404, headers: noStore });
}
