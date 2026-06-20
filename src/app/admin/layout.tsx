import { Sidebar } from "@/components/admin/Sidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { getSession } from "@/lib/auth/session";
import "@/styles/admin.css";

/**
 * Admin layout — wraps all /admin/* pages.
 *
 * Auth guard is handled by middleware.ts, NOT here.
 * The middleware already redirects unauthenticated users to /admin/login
 * and redirects authenticated users away from /admin/login.
 * Adding a redirect() here causes a redirect loop: /admin/login
 * also runs this layout, which would redirect to /admin/login again.
 *
 * When no session is found (on /admin/login), we render children
 * without sidebar/header so the login form displays as a clean centered card.
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  // No session → login page (middleware already verified this is the only
  // unauthenticated path that can reach this layout)
  if (!session) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-[var(--admin-bg)]">
      {/* Fixed sidebar — hidden on mobile, visible on lg+ */}
      <Sidebar />

      {/* Main content area */}
      <div className="lg:pl-60">
        <AdminHeader username={session.username} />
        <main className="p-6 max-w-7xl mx-auto">{children}</main>
      </div>
    </div>
  );
}
