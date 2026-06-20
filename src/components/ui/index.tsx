/**
 * Reusable UI primitives for the warm, artisanal aesthetic.
 */

import { cn } from "@/lib/utils";

// ── Tag Pill ────────────────────────────────────────────

interface TagProps {
  label: string;
  href?: string;
  active?: boolean;
  className?: string;
}

export function Tag({ label, href, active = false, className }: TagProps) {
  const baseClasses = cn(
    "inline-block text-xs px-3 py-1.5 rounded-full transition-colors",
    "border",
    active
      ? "bg-[var(--accent)] text-white border-[var(--accent)]"
      : "bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-color)] hover:border-[var(--accent)] hover:text-[var(--accent)]",
    className
  );

  if (href) {
    return <a href={href} className={baseClasses}>{label}</a>;
  }
  return <span className={baseClasses}>{label}</span>;
}

// ── Badge ───────────────────────────────────────────────

interface BadgeProps {
  variant: "published" | "draft" | "sold" | "featured";
  className?: string;
}

const badgeVariants: Record<BadgeProps["variant"], string> = {
  published: "bg-[var(--color-sage-light)] text-[var(--color-soft-brown)]",
  draft: "bg-[var(--color-rose-light)] text-[var(--color-warm-brown)]",
  sold: "bg-[var(--color-warm-brown)] text-[var(--color-cream)]",
  featured: "bg-[var(--accent)] text-white",
};

const badgeLabels: Record<BadgeProps["variant"], string> = {
  published: "Published",
  draft: "Draft",
  sold: "Sold",
  featured: "Featured",
};

export function Badge({ variant, className }: BadgeProps) {
  return (
    <span className={cn(
      "inline-block text-xs px-2 py-1 rounded-full font-medium",
      badgeVariants[variant],
      className
    )}>
      {badgeLabels[variant]}
    </span>
  );
}

// ── Divider ─────────────────────────────────────────────

interface DividerProps {
  variant?: "organic" | "decorative";
  decorative?: string;
  className?: string;
}

export function Divider({ variant = "organic", decorative = "✦", className }: DividerProps) {
  if (variant === "decorative") {
    return (
      <div className={cn("divider-decorative", className)} aria-hidden="true">
        {decorative}
      </div>
    );
  }
  return <hr className={cn("divider-organic", className)} aria-hidden="true" />;
}

// ── Section Wrapper ─────────────────────────────────────

interface SectionProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}

export function Section({ title, subtitle, children, className }: SectionProps) {
  return (
    <section className={cn("py-12", className)}>
      {title && (
        <div className="text-center mb-10">
          <h2 className="font-serif text-3xl text-[var(--text-primary)] mb-3">{title}</h2>
          {subtitle && (
            <p className="text-sm text-[var(--text-muted)] max-w-lg mx-auto">{subtitle}</p>
          )}
          <Divider variant="decorative" />
        </div>
      )}
      {children}
    </section>
  );
}
