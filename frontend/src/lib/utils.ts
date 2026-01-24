import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge Tailwind classes with clsx.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format currency amount.
 */
export function formatCurrency(
  amount: number,
  currency: string = "USD"
): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amount);
}

/**
 * Format date string.
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

/**
 * Get category color.
 */
export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    utilities: "bg-blue-500",
    subscription: "bg-purple-500",
    food: "bg-orange-500",
    transport: "bg-cyan-500",
    shopping: "bg-pink-500",
    entertainment: "bg-indigo-500",
    health: "bg-red-500",
    insurance: "bg-yellow-500",
    housing: "bg-green-500",
    other: "bg-gray-500",
  };
  return colors[category] || colors.other;
}

/**
 * Get insight type icon and color.
 */
export function getInsightStyle(type: string): {
  color: string;
  bgColor: string;
} {
  const styles: Record<string, { color: string; bgColor: string }> = {
    trend: { color: "text-blue-400", bgColor: "bg-blue-500/20" },
    anomaly: { color: "text-yellow-400", bgColor: "bg-yellow-500/20" },
    waste: { color: "text-red-400", bgColor: "bg-red-500/20" },
    opportunity: { color: "text-green-400", bgColor: "bg-green-500/20" },
    warning: { color: "text-orange-400", bgColor: "bg-orange-500/20" },
  };
  return styles[type] || styles.trend;
}
