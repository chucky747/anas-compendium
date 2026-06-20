"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { users } from "../../../drizzle/schema";
import { eq, sql } from "drizzle-orm";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession, clearSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";

// --- Login ---

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export interface LoginState {
  error?: string;
}

/**
 * Handle login form submission.
 * Validates credentials, creates a session, and redirects to /admin.
 */
export async function loginAction(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    username: formData.get("username"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: "Username and password are required." };
  }

  const { username, password } = parsed.data;

  // Look up user in DB
  const user = db
    .select()
    .from(users)
    .where(eq(users.username, username))
    .get();

  if (!user) {
    return { error: "Invalid username or password." };
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    return { error: "Invalid username or password." };
  }

  await createSession(user.id, user.username);
  redirect("/admin");
}

// --- Logout ---

/**
 * Clear session and redirect to login page.
 */
export async function logoutAction(): Promise<void> {
  await clearSession();
  redirect("/admin/login");
}

// --- First-time setup ---

/** Shape returned by the setup form action. */
export interface SetupState {
  error?: string;
}

/**
 * Check whether any admin users exist in the database.
 * Used by pages and middleware to decide whether to show setup or login.
 * Returns true if at least one user exists (setup is already done).
 */
export async function checkSetupCompleted(): Promise<boolean> {
  const row = db.select({ count: sql<number>`count(*)` }).from(users).get();
  return (row?.count ?? 0) > 0;
}

const setupSchema = z
  .object({
    username: z
      .string()
      .min(3, "Username must be at least 3 characters")
      .max(50, "Username must be 50 characters or less"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

/**
 * First-time account creation action.
 * Only succeeds when no users exist in the database — locks after first account.
 * On success, creates the user, starts a session, and redirects to /admin.
 */
export async function setupAction(
  _prevState: SetupState,
  formData: FormData,
): Promise<SetupState> {
  // Guard: only allow setup when no users exist
  const alreadySetup = await checkSetupCompleted();
  if (alreadySetup) {
    return { error: "An admin account already exists. Please sign in instead." };
  }

  const parsed = setupSchema.safeParse({
    username: formData.get("username"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return { error: firstIssue?.message ?? "Invalid form data." };
  }

  const { username, password } = parsed.data;

  // Double-check no user was created between guard and insert (race condition)
  if (await checkSetupCompleted()) {
    return { error: "An admin account already exists. Please sign in instead." };
  }

  const passwordHash = await hashPassword(password);
  const now = new Date().toISOString();

  db.insert(users)
    .values({ username, passwordHash, createdAt: now })
    .run();

  // Look up the newly created user to get the auto-incremented ID
  const created = db
    .select()
    .from(users)
    .where(eq(users.username, username))
    .get();

  if (!created) {
    return { error: "Account creation failed. Please try again." };
  }

  await createSession(created.id, created.username);
  redirect("/admin");
}

// --- Seed helper (used by scripts/seed.ts) ---

/**
 * Create or update the admin user in the database.
 * Used by the seed script to ensure an admin account exists.
 */
export async function seedAdminUser(
  username: string,
  plainPassword: string,
): Promise<void> {
  const passwordHash = await hashPassword(plainPassword);

  const existing = db
    .select()
    .from(users)
    .where(eq(users.username, username))
    .get();

  if (existing) {
    db.update(users)
      .set({ passwordHash })
      .where(eq(users.id, existing.id))
      .run();
  } else {
    db.insert(users)
      .values({ username, passwordHash, createdAt: new Date().toISOString() })
      .run();
  }
}
