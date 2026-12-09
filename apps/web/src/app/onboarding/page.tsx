import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { CreateOrganization } from "@clerk/nextjs";
import { getT } from "@/lib/i18n/server";

export default async function OnboardingPage() {
  const { userId, orgId } = await auth();
  if (!userId) redirect("/sign-in");
  if (orgId) redirect("/onboarding/setup");

  const t = await getT();

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">{t.onboarding.welcome}</h1>
        <p className="text-sm text-muted-foreground">{t.onboarding.createWorkspace}</p>
      </div>
      <CreateOrganization afterCreateOrganizationUrl="/onboarding/setup" />
    </div>
  );
}
