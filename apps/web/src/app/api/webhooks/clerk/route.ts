import { type NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { Webhook } from "svix";
import { z } from "zod";
import { db } from "@rudd/db";
import { tenants, agentSettings } from "@rudd/db";
import { eq } from "drizzle-orm";
import { env } from "@/lib/env";
import { deleteTenantData, tenantIdForClerkOrg } from "@/server/tenants";
import { DEFAULT_WORKING_HOURS } from "@rudd/shared";

const orgEventSchema = z.object({
  type: z.string(),
  // organization.deleted carries only the id, so name must be optional.
  data: z.object({
    id: z.string(),
    name: z.string().optional(),
    slug: z.string().optional(),
  }),
});

export async function POST(request: NextRequest): Promise<NextResponse> {
  let secret: string;
  try {
    secret = env.clerkWebhook.CLERK_WEBHOOK_SECRET;
  } catch {
    console.error("[clerk-webhook] CLERK_WEBHOOK_SECRET is not set");
    return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });
  }
  const headersList = await headers();

  const svixId = headersList.get("svix-id");
  const svixTimestamp = headersList.get("svix-timestamp");
  const svixSignature = headersList.get("svix-signature");

  if (!svixId || !svixTimestamp || !svixSignature) {
    return NextResponse.json({ error: "Missing svix headers" }, { status: 400 });
  }

  const rawBody = await request.text();

  let payload: z.infer<typeof orgEventSchema>;
  try {
    const wh = new Webhook(secret);
    const verified = wh.verify(rawBody, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    });
    payload = orgEventSchema.parse(verified);
  } catch {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
  }

  if (payload.type === "organization.deleted") {
    const tenantId = await tenantIdForClerkOrg(payload.data.id);
    if (tenantId) await deleteTenantData(tenantId);
    return NextResponse.json({ ok: true });
  }

  if (payload.type === "organization.updated" && payload.data.name) {
    await db.update(tenants).set({ name: payload.data.name, updatedAt: new Date() }).where(eq(tenants.clerkOrgId, payload.data.id));
    return NextResponse.json({ ok: true });
  }

  if (payload.type === "organization.created" && payload.data.name) {
    const { id: clerkOrgId, name } = payload.data;

    await db
      .insert(tenants)
      .values({ clerkOrgId, name })
      .onConflictDoNothing({ target: tenants.clerkOrgId });

    const [tenant] = await db
      .select({ id: tenants.id })
      .from(tenants)
      .where(eq(tenants.clerkOrgId, clerkOrgId))
      .limit(1);

    if (tenant) {
      await db
        .insert(agentSettings)
        .values({
          tenantId: tenant.id,
          businessName: name,
          timezone: "UTC",
          workingHours: DEFAULT_WORKING_HOURS,
          services: [],
        })
        .onConflictDoNothing({ target: agentSettings.tenantId });
    }
  }

  return NextResponse.json({ ok: true });
}
