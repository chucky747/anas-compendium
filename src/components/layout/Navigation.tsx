"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Moon, Sun } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import type { NavigationItem } from "@/lib/content";

interface NavigationProps {
  siteName: string;
  tagline: string;
  links: NavigationItem[];
}

/**
 * Config-driven navigation. Receives data from server layout as props.
 * Mobile hamburger with warm animated transition.
 * Includes dark mode toggle.
 */
export function Navigation({ siteName, tagline, links }: NavigationProps) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  const [isOpen, setIsOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  // Sync dark mode from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("theme");
    setIsDark(stored === "dark" || (!stored && window.matchMedia("(prefers-color-scheme: dark)").matches));
  }, []);

  function toggleDark() {
    const next = !isDark;
    setIsDark(next);
    localStorage.setItem("theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
  }

  // Close mobile nav on route change
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  return (
    <header className={cn("sticky top-0 z-50 backdrop-blur-md border-b", isAdmin ? "bg-[var(--admin-sidebar-bg)] border-[var(--admin-sidebar-bg)]" : "bg-[var(--bg-nav)] border-[var(--border-color)]")}>
      <nav className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between" aria-label="Main navigation">
        {/* Logo / Home link */}
        <Link
          href="/"
          className={cn("font-serif text-xl tracking-wide transition-colors", isAdmin ? "text-white hover:text-zinc-300" : "text-[var(--text-primary)] hover:text-[var(--accent)]")}
        >
          {siteName}
          <span className={cn("hidden sm:inline text-sm ml-3 font-sans", isAdmin ? "text-zinc-400" : "text-[var(--text-muted)]")}>
            {tagline}
          </span>
        </Link>

        {/* Desktop nav links */}
        <div className="hidden md:flex items-center gap-8">
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={
                isAdmin
                  ? cn("text-sm tracking-wide transition-colors hover:text-white", pathname === item.href ? "text-white" : "text-zinc-300")
                  : cn("text-sm tracking-wide transition-colors hover:text-[var(--accent)]", pathname === item.href ? "text-[var(--accent)]" : "text-[var(--text-secondary)]")
              }
            >
              {item.label}
            </Link>
          ))}
          {/* Dark mode toggle — hidden in admin dashboard */}
          {!isAdmin && (
            <button
              onClick={toggleDark}
              className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--border-color)] transition-colors"
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          )}
        </div>

        {/* Mobile hamburger + dark toggle */}
        <div className="flex items-center gap-2 md:hidden">
          {/* Dark mode toggle — hidden in admin dashboard */}
          {!isAdmin && (
            <button
              onClick={toggleDark}
              className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          )}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={cn("p-2 rounded-xl transition-colors", isAdmin ? "text-white hover:text-zinc-300" : "text-[var(--text-muted)] hover:text-[var(--text-primary)]")}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile nav overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className={cn(
              "md:hidden overflow-hidden backdrop-blur-md border-b",
              isAdmin
                ? "bg-[var(--admin-sidebar-bg)] border-white/10"
                : "bg-[var(--bg-nav)] border-[var(--border-color)]"
            )}
          >
            <div className="px-6 py-4 flex flex-col gap-3">
              {links.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={
                    isAdmin
                      ? cn("text-base py-2 tracking-wide transition-colors hover:text-white", pathname === item.href ? "text-white" : "text-zinc-300")
                      : cn("text-base py-2 tracking-wide transition-colors", pathname === item.href ? "text-[var(--accent)]" : "text-[var(--text-secondary)]")
                  }
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
