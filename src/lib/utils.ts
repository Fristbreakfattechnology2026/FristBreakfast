import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

/** Keeps a one-letter word ("A", "I") on the same line as the next word, so headlines don't end a line with a lone "A". */
export const keepTogether = <T,>(text: T): T =>
  (typeof text === "string" ? text.replace(/(^|\s)([AaI])\s+/g, "$1$2\u00a0") : text) as T;
