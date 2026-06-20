"use client";

import { useActionState } from "react";
import { setupAction, type SetupState } from "@/lib/actions/auth";

const initialState: SetupState = {};

/**
 * First-time account creation form.
 * Only rendered when no admin user exists in the database.
 * Uses React 19's useActionState for form handling.
 * Validates: username (3+ chars), password (8+ chars), confirm match.
 */
export function SetupForm() {
  const [state, formAction, isPending] = useActionState(
    setupAction,
    initialState,
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--admin-bg)] px-4">
      <div className="w-full max-w-sm">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-xl font-semibold text-gray-900">
              Ana&apos;s Compendium
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Create your admin account
            </p>
            <p className="text-xs text-gray-400 mt-2">
              This is a one-time setup. After creating an account, this page
              will be locked.
            </p>
          </div>

          {/* Form */}
          <form action={formAction} className="space-y-5">
            {state.error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-md px-4 py-3">
                {state.error}
              </div>
            )}

            <div>
              <label
                htmlFor="username"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Username
              </label>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                required
                minLength={3}
                maxLength={50}
                placeholder="Choose a username"
                className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm
                           placeholder:text-gray-400 focus:border-[var(--admin-accent)] focus:ring-1
                           focus:ring-[var(--admin-accent)] focus:outline-none"
              />
              <p className="text-xs text-gray-400 mt-1">
                At least 3 characters
              </p>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                placeholder="Create a strong password"
                className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm
                           placeholder:text-gray-400 focus:border-[var(--admin-accent)] focus:ring-1
                           focus:ring-[var(--admin-accent)] focus:outline-none"
              />
              <p className="text-xs text-gray-400 mt-1">
                At least 8 characters
              </p>
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                placeholder="Re-enter your password"
                className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm
                           placeholder:text-gray-400 focus:border-[var(--admin-accent)] focus:ring-1
                           focus:ring-[var(--admin-accent)] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full rounded-md bg-[var(--admin-accent)] px-4 py-2 text-sm font-medium
                         text-white hover:bg-[var(--admin-accent-hover)] focus:outline-none
                         focus:ring-2 focus:ring-[var(--admin-accent)] focus:ring-offset-2
                         disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isPending ? "Creating account..." : "Create admin account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
