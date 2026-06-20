import { redirect } from "next/navigation";
import { checkSetupCompleted } from "@/lib/actions/auth";
import { SetupForm } from "@/components/admin/SetupForm";

/** This page queries the database — cannot be statically prerendered. */
export const dynamic = "force-dynamic";

/**
 * First-time account creation page.
 * - If an admin account already exists, redirect to /admin/login (locked).
 * - Otherwise, render the setup form so the user can create the first account.
 */
export default async function SetupPage() {
  const alreadySetup = await checkSetupCompleted();

  if (alreadySetup) {
    redirect("/admin/login");
  }

  return <SetupForm />;
}
