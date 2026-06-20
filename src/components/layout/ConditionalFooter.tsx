"use client";

import { usePathname } from "next/navigation";
import { Footer } from "@/components/layout/Footer";
import type { NavigationItem, SocialLinks } from "@/lib/content";

interface ConditionalFooterProps {
  artistName: string;
  contactEmail: string;
  social: SocialLinks;
  navLinks: NavigationItem[];
  tagline?: string;
  copyrightText?: string;
}

/**
 * Client wrapper — renders Footer only on non-admin routes.
 * Uses usePathname() to detect admin pages at render time.
 */
export function ConditionalFooter({ artistName, contactEmail, social, navLinks, tagline, copyrightText }: ConditionalFooterProps) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) return null;

  return (
    <Footer
      artistName={artistName}
      contactEmail={contactEmail}
      social={social}
      navLinks={navLinks}
      tagline={tagline}
      copyrightText={copyrightText}
    />
  );
}
