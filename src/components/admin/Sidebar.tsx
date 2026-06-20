"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Package,
  FileText,
  Settings,
  ChevronLeft,
  X,
} from "lucide-react";
import { useState } from "react";

/** Navigation groups for the admin sidebar. */
const NAV_GROUPS = [
  {
    label: "Content",
    items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
      { href: "/admin/stories", label: "Stories", icon: BookOpen },
      { href: "/admin/items", label: "Items", icon: Package },
      { href: "/admin/pages", label: "Pages", icon: FileText },
    ],
  },
  {
    label: "Settings",
    items: [
      { href: "/admin/settings", label: "Site Settings", icon: Settings },
    ],
  },
];

/**
 * Admin sidebar navigation — client component.
 * Fixed on desktop (240px), overlay drawer on mobile.
 * Active link detection via usePathname().
 */
export function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  /** Check if a nav item is active based on the current pathname. */
  function isActive(href: string, exact = false): boolean {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  }

  const navContent = (
    <div className="flex flex-col h-full">
      {/* Logo / site name */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-white/10">
        <Link href="/admin" className="text-white font-semibold text-sm tracking-wide">
          Ana&apos;s Compendium
        </Link>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden text-white/60 hover:text-white transition-colors"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation groups */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <h3 className="px-3 text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
              {group.label}
            </h3>
            <ul className="space-y-1">
              {group.items.map((item) => {
                const active = isActive(item.href, item.exact);
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors
                        ${
                          active
                            ? "bg-[var(--admin-sidebar-active)] text-white"
                            : "text-zinc-200 hover:bg-white/10 hover:text-white"
                        }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Back to site */}
      <div className="px-3 py-4 border-t border-white/10">
        <Link
          href="/"
          className="flex items-center gap-2 px-3 py-2 rounded-md text-sm text-zinc-300
                     hover:bg-white/10 hover:text-white transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          View Site
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-3 left-3 z-50 p-2 rounded-md bg-[var(--admin-sidebar-bg)] text-white shadow-lg"
        aria-label="Open sidebar"
      >
        <LayoutDashboard className="h-5 w-5" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar — fixed on desktop, overlay on mobile */}
      <aside
        className={`fixed top-0 left-0 z-40 h-full w-60 bg-[var(--admin-sidebar-bg)]
                    transform transition-transform duration-200 ease-in-out
                    lg:translate-x-0
                    ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {navContent}
      </aside>
    </>
  );
}
