import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * Merges multiple class values into a single string, handling conditional and array values,
 * and resolves Tailwind CSS class conflicts.
 *
 * @param inputs - A list of class values (strings, arrays, or objects) to be merged.
 * @returns A string containing the merged class names with Tailwind CSS conflict resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}