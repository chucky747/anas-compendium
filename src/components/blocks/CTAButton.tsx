/**
 * CTAButton — Call-to-action button linking to any URL.
 * Supports primary (filled) and secondary (outlined) variants.
 */
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { CTAButtonBlockData } from "@/lib/blocks";

interface CTAButtonProps {
  data: CTAButtonBlockData;
}

export function CTAButton({ data }: CTAButtonProps) {
  if (!data.href) {
    return (
      <div className="rounded-[var(--radius-card)] border-2 border-dashed border-[var(--border-color)] p-12 text-center text-[var(--text-secondary)]">
        Add a link URL to activate this button.
      </div>
    );
  }

  const isExternal = data.href.startsWith("http");

  const baseClasses = cn(
    "inline-flex items-center justify-center px-8 py-3 rounded-full font-semibold text-lg transition-all duration-200",
    "focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2",
    data.variant === "primary" && "bg-[var(--accent)] text-white hover:bg-[var(--accent-dark)] shadow-lg hover:shadow-xl",
    data.variant === "secondary" && "border-2 border-[var(--accent)] text-[var(--accent)] bg-transparent hover:bg-[var(--accent)] hover:text-white",
  );

  return (
    <div className="flex justify-center py-4">
      <Link
        href={data.href}
        className={baseClasses}
        {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {data.text || "Learn More"}
      </Link>
    </div>
  );
}
