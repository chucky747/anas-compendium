/**
 * Shared utility helpers used across components and pages.
 */

import { type ClassValue, clsx } from "clsx";
// Note: tailwind-merge is not installed yet; we'll use a simple version or
// skip merging for now since Tailwind v4 has native support.
// For Tailwind v4, class conflicts are resolved by the engine itself,
// so we only need clsx for conditional joining.

/**
 * Conditionally join CSS class names together.
 * For Tailwind v4, conflicts are resolved by the engine — no merge needed.
 */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

/**
 * Format a date string to a human-readable format.
 */
export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * Convert a string to a URL-safe slug.
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

/**
 * Check if a story's age range includes the given age.
 */
export function ageInRange(ageRange: [number, number], age: number): boolean {
  return age >= ageRange[0] && age <= ageRange[1];
}

/**
 * Format a price in USD.
 */
export function formatPrice(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents);
}
