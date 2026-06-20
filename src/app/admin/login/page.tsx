import { redirect } from "next/navigation";
import { checkSetupCompleted } from "@/lib/actions/auth";
import { LoginForm } from "@/components/admin/LoginForm";

/** This page queries the database — cannot be statically prerendered. */
export const dynamic = "force-dynamic";

/**
 * Admin login page.
 * - If no admin account exists yet, redirect to /admin/setup for first-time setup.
 * - Otherwise, render the login form.
 */
export default async function LoginPage() {
  const alreadySetup = await checkSetupCompleted();

  if (!alreadySetup) {
    redirect("/admin/setup");
  }

  return <LoginForm />;
}
