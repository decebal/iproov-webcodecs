import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge Tailwind CSS classes with conflict resolution
 * From shadcn/ui and Midday v1
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
