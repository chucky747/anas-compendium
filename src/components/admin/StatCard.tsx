import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface StatCardProps {
  icon: React.ReactNode;
  count: number;
  label: string;
  href: string;
  color: "blue" | "emerald" | "amber" | "rose";
}

/** Use accent-derived tints for consistent theming. */
const colorClasses: Record<StatCardProps["color"], string> = {
  blue: "bg-[var(--admin-accent)]/10 text-blue-600",
  emerald: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
  rose: "bg-rose-50 text-rose-600",
};

/**
 * Dashboard stat card — icon, count, label, and link.
 * Used in the admin dashboard overview grid.
 */
export function StatCard({ icon, count, label, href, color }: StatCardProps) {
  return (
    <Link
      href={href}
      className="bg-white rounded-lg border border-[var(--admin-border)] shadow-sm p-5
                 hover:shadow-md transition-shadow group"
    >
      <div className="flex items-start justify-between">
        <div className={`p-2.5 rounded-lg ${colorClasses[color]}`}>{icon}</div>
        <ChevronRight className="h-4 w-4 text-gray-300 group-hover:text-gray-500 transition-colors" />
      </div>
      <div className="mt-4">
        <p className="text-2xl font-semibold text-gray-900">
          {count}
        </p>
        <p className="text-sm text-gray-500 mt-0.5">
          {label}
        </p>
      </div>
    </Link>
  );
}
