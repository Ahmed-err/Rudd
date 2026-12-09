import { auth, clerkClient } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { SetupForm } from "./setup-form";
import { getT } from "@/lib/i18n/server";

export default async function OnboardingSetupPage() {
  const { userId, orgId } = await auth();
  if (!userId) redirect("/sign-in");
  if (!orgId) redirect("/onboarding");

  const client = await clerkClient();
  const [org, t] = await Promise.all([
    client.organizations.getOrganization({ organizationId: orgId }),
    getT(),
  ]);

  return (
    <SetupForm defaultBusinessName={org.name} t={t.onboarding.setup} />
  );
}
