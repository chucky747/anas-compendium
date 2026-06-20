import Link from "next/link";
import { Globe, ShoppingBag, Heart } from "lucide-react";
import type { NavigationItem, SocialLinks } from "@/lib/content";

interface FooterProps {
  artistName: string;
  contactEmail: string;
  social: SocialLinks;
  navLinks: NavigationItem[];
  tagline?: string;
  copyrightText?: string;
}

/**
 * Footer — artist name, nav links, social icons, copyright.
 * All data driven from config/site.yaml, passed as props from server layout.
 */
export function Footer({ artistName, contactEmail, social, navLinks, tagline, copyrightText }: FooterProps) {
  return (
    <footer className="border-t border-[var(--border-color)] mt-20">
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Artist info */}
          <div>
            <h3 className="font-serif text-lg mb-2">{artistName}</h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {tagline || "Storyteller &amp; fiber artist"}
            </p>
            <a
              href={`mailto:${contactEmail}`}
              className="text-sm text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors mt-2 inline-block"
            >
              {contactEmail}
            </a>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-serif text-sm mb-3 text-[var(--text-muted)] uppercase tracking-widest">
              Explore
            </h4>
            <div className="flex flex-col gap-2">
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-sm text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Social & Credits */}
          <div>
            <h4 className="font-serif text-sm mb-3 text-[var(--text-muted)] uppercase tracking-widest">
              Connect
            </h4>
            <div className="flex items-center gap-4 mb-4">
              {social.instagram && (
                <a
                  href={`https://instagram.com/${social.instagram.replace("@", "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
                  aria-label="Instagram"
                >
                  <Globe size={20} />
                </a>
              )}
              {social.etsy && (
                <a
                  href={`https://etsy.com/shop/${social.etsy}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
                  aria-label="Etsy shop"
                >
                  <ShoppingBag size={20} />
                </a>
              )}
              {social.ravelry && (
                <a
                  href={`https://ravelry.com/designers/${social.ravelry}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
                  aria-label="Ravelry"
                >
                  <Heart size={20} />
                </a>
              )}
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-4">
              &copy; {new Date().getFullYear()} {artistName}.<br />
              {copyrightText || "Made with love, stitch by stitch."}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
