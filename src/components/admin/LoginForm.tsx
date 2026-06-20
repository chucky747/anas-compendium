"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "@/lib/actions/auth";

const initialState: LoginState = {};

/**
 * Admin login form — standalone client component.
 * Uses React 19's useActionState for form handling.
 * Accepts an optional message prop for contextual banners
 * (e.g., "Setup complete! Please sign in").
 */
export function LoginForm({ message }: { message?: string }) {
  const [state, formAction, isPending] = useActionState(
    loginAction,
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
              Sign in to manage your site
            </p>
          </div>

          {/* Contextual message */}
          {message && (
            <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-md px-4 py-3 mb-5">
              {message}
            </div>
          )}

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
                className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm
                           placeholder:text-gray-400 focus:border-[var(--admin-accent)] focus:ring-1
                           focus:ring-[var(--admin-accent)] focus:outline-none"
              />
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
                autoComplete="current-password"
                required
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
              {isPending ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
