import { logoutAction } from "@/lib/actions/auth";
import { LogOut, ExternalLink } from "lucide-react";

interface AdminHeaderProps {
  username: string;
}

/**
 * Admin top header bar — server component.
 * Shows username, View Site link, and logout button.
 */
export function AdminHeader({ username }: AdminHeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-[var(--admin-border)] shadow-sm">
      <div className="flex items-center justify-between px-6 py-3">
        {/* Left: page context (empty for now, breadcrumbs can go here) */}
        <div>
          <span className="text-sm text-gray-500">
            Logged in as{" "}
            <span className="font-medium text-gray-900">
              {username}
            </span>
          </span>
        </div>

        {/* Right: actions */}
        <div className="flex items-center gap-3">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm text-gray-500
                       hover:text-blue-600 transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Site
          </a>

          <form action={logoutAction}>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-md bg-red-600 px-3 py-1.5
                         text-sm text-white hover:bg-red-700 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              Log out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
